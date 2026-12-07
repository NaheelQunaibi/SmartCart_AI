import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as api from '../../api';
import { errorMessage } from '../../api/client';
import { Loader, ErrorBox } from '../../components/States';

const EMPTY = { name: '', categoryId: '', description: '', price: '', stockQuantity: '', imageUrl: '', isActive: true };

// One form for both "Add product" (/admin/products/new) and "Edit product" (/admin/products/:id/edit)
export default function AdminProductForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  const categories = useQuery({ queryKey: ['categories'], queryFn: api.getCategories });
  const product = useQuery({ queryKey: ['product', id], queryFn: () => api.getProduct(id), enabled: editing });

  useEffect(() => {
    if (!product.data) return;
    const p = product.data;
    setForm({
      name: p.name || '', categoryId: p.category_id ?? '', description: p.description || '',
      price: p.price, stockQuantity: p.stock_quantity, imageUrl: p.image_url || '', isActive: p.is_active,
    });
  }, [product.data]);

  const save = useMutation({
    mutationFn: (body) => (editing ? api.adminUpdateProduct(id, body) : api.adminCreateProduct(body)),
    onSuccess: () => {
      toast.success(editing ? 'Changes saved' : 'Product added');
      qc.invalidateQueries({ queryKey: ['products'] });
      qc.invalidateQueries({ queryKey: ['product', id] });
      navigate('/admin/products');
    },
    onError: (err) => setError(errorMessage(err)),
  });

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const submit = (e) => {
    e.preventDefault();
    // Same rules as the backend "product" validator
    if (!form.name.trim()) return setError('Name is required.');
    if (form.price === '' || !Number.isFinite(Number(form.price)) || Number(form.price) < 0) return setError('Price must be a number of 0 or more.');
    if (form.stockQuantity === '' || !Number.isInteger(Number(form.stockQuantity)) || Number(form.stockQuantity) < 0) return setError('Stock quantity must be a whole number of 0 or more.');
    setError('');
    save.mutate({
      name: form.name.trim(),
      categoryId: form.categoryId === '' ? null : Number(form.categoryId),
      description: form.description.trim(),
      price: Number(form.price),
      stockQuantity: Number(form.stockQuantity),
      imageUrl: form.imageUrl.trim() || null,
      isActive: form.isActive,
    });
  };

  if (editing && product.isLoading) return <Loader text="Loading product…" />;
  if (editing && product.isError) return <ErrorBox message={errorMessage(product.error)} onRetry={product.refetch} />;

  return (
    <section>
      <p className="muted"><Link to="/admin/products">← Back to products</Link></p>
      <h1>{editing ? 'Edit product' : 'Add product'}</h1>
      <form className="card" onSubmit={submit}>
        <div className="two-col">
          <label>Name<input value={form.name} onChange={set('name')} /></label>
          <label>Category
            <select value={form.categoryId} onChange={set('categoryId')}>
              <option value="">No category</option>
              {categories.data?.map((c) => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}
            </select>
          </label>
        </div>
        <label>Description<textarea rows="3" value={form.description} onChange={set('description')} /></label>
        <div className="two-col three">
          <label>Price<input type="number" step="0.01" min="0" value={form.price} onChange={set('price')} /></label>
          <label>Stock quantity<input type="number" step="1" min="0" value={form.stockQuantity} onChange={set('stockQuantity')} /></label>
          <label>Image URL<input type="url" value={form.imageUrl} onChange={set('imageUrl')} placeholder="https://" /></label>
        </div>
        <label className="check"><input type="checkbox" checked={form.isActive} onChange={set('isActive')} /> Active (visible in store)</label>
        {error && <p className="field-error" role="alert">{error}</p>}
        <div className="row">
          <button className="btn" disabled={save.isPending}>{save.isPending ? 'Saving…' : editing ? 'Save changes' : 'Save product'}</button>
          <Link className="btn secondary" to="/admin/products">Cancel</Link>
        </div>
      </form>
    </section>
  );
}
