import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as api from '../../api';
import { errorMessage } from '../../api/client';
import { Loader, ErrorBox, Empty } from '../../components/States';
import ConfirmModal from '../../components/ConfirmModal';
import { money } from '../../utils/format';

export default function AdminProducts() {
  const qc = useQueryClient();
  const [toDelete, setToDelete] = useState(null);
  const products = useQuery({ queryKey: ['products', 'admin'], queryFn: () => api.getProducts({ limit: 100 }) });

  const del = useMutation({
    mutationFn: (id) => api.adminDeleteProduct(id),
    onSuccess: () => {
      toast.success('Product deleted');
      setToDelete(null);
      qc.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (err) => { toast.error(errorMessage(err)); setToDelete(null); }, // 409 if it appears in orders/carts
  });

  return (
    <section>
      <div className="row between">
        <h1>Manage products</h1>
        <Link className="btn" to="/admin/products/new">Add product</Link>
      </div>

      {products.isLoading && <Loader text="Loading products…" />}
      {products.isError && <ErrorBox message={errorMessage(products.error)} onRetry={products.refetch} />}
      {products.data?.length === 0 && <Empty text="No products yet. Add your first product." />}

      <div className="list">
        {products.data?.map((p) => (
          <div className="list-row" key={p.product_id}>
            <span className="grow">{p.name}</span>
            <span className="muted">Stock: {p.stock_quantity}</span>
            <span className="amount">{money(p.price)}</span>
            <Link className="btn secondary sm" to={`/admin/products/${p.product_id}/edit`}>Edit</Link>
            <button className="btn danger sm" onClick={() => setToDelete(p)}>Delete</button>
          </div>
        ))}
      </div>

      {toDelete && (
        <ConfirmModal
          title="Delete product?"
          message={`“${toDelete.name}” will be removed from the store. This can’t be undone.`}
          confirmText="Delete"
          busy={del.isPending}
          onConfirm={() => del.mutate(toDelete.product_id)}
          onCancel={() => setToDelete(null)}
        />
      )}
    </section>
  );
}
