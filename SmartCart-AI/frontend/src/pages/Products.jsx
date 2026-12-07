import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import * as api from '../api';
import { errorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Loader, ErrorBox, Empty } from '../components/States';
import { money } from '../utils/format';

export default function Products() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');

  const categories = useQuery({ queryKey: ['categories'], queryFn: api.getCategories });
  const products = useQuery({
    queryKey: ['products', search, categoryId],
    queryFn: () => api.getProducts({ search: search || undefined, categoryId: categoryId || undefined }),
  });
  // AI recommendations are for logged-in customers only (GET /recommendations is CUSTOMER-only)
  const recs = useQuery({ queryKey: ['recommendations'], queryFn: api.getRecommendations, enabled: !!user && !isAdmin });

  const add = useMutation({
    mutationFn: (id) => api.addToCart(id, 1),
    onSuccess: () => toast.success('Added to cart'),
    onError: (err) => toast.error(errorMessage(err)),  // e.g. 409 exceeds stock
  });

  const addToCart = (id) => (user ? add.mutate(id) : navigate('/login'));

  return (
    <section>
      <h1>Products</h1>
      <form className="toolbar" onSubmit={(e) => { e.preventDefault(); setSearch(input.trim()); }}>
        <input placeholder="Search by name or keyword" value={input} onChange={(e) => setInput(e.target.value)} />
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          <option value="">All categories</option>
          {categories.data?.map((c) => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}
        </select>
        <button className="btn">Search</button>
      </form>

      {recs.data?.length > 0 && !search && !categoryId && (
        <div className="recs">
          <h2>Recommended for you</h2>
          <div className="chips">
            {recs.data.slice(0, 4).map((p) => (
              <Link className="chip" key={p.product_id} to={`/products/${p.product_id}`}>{p.name} · {money(p.price)}</Link>
            ))}
          </div>
        </div>
      )}

      {products.isLoading && <Loader text="Loading products…" />}
      {products.isError && <ErrorBox message={errorMessage(products.error)} onRetry={products.refetch} />}
      {products.data?.length === 0 && <Empty text="No products match your search." />}

      <div className="grid">
        {products.data?.map((p) => (
          <article className="product" key={p.product_id}>
            <Link to={`/products/${p.product_id}`} className="img" aria-label={`View ${p.name}`}>
              {p.image_url && <img src={p.image_url} alt={p.name} />}
            </Link>
            <h3><Link to={`/products/${p.product_id}`}>{p.name}</Link></h3>
            <p className="muted">{p.category_name}</p>
            <p className="price">{money(p.price)}</p>
            {!isAdmin && (
              <button className="btn" disabled={p.stock_quantity < 1 || add.isPending} onClick={() => addToCart(p.product_id)}>
                {p.stock_quantity < 1 ? 'Out of stock' : 'Add to cart'}
              </button>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
