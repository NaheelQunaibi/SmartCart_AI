import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as api from '../api';
import { errorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Loader, ErrorBox } from '../components/States';
import { money, formatDate } from '../utils/format';

export default function ProductDetails() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [quantity, setQuantity] = useState(1);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [reviewError, setReviewError] = useState('');

  const product = useQuery({ queryKey: ['product', id], queryFn: () => api.getProduct(id) });

  const add = useMutation({
    mutationFn: () => api.addToCart(Number(id), Number(quantity)),
    onSuccess: () => toast.success('Added to cart'),
    onError: (err) => toast.error(errorMessage(err)),
  });

  const submitReview = useMutation({
    mutationFn: () => api.addReview(id, { rating: Number(review.rating), comment: review.comment.trim() }),
    onSuccess: () => {
      toast.success('Review submitted');
      setReview({ rating: 5, comment: '' });
      qc.invalidateQueries({ queryKey: ['product', id] });
    },
    onError: (err) => setReviewError(errorMessage(err)),
  });

  if (product.isLoading) return <Loader text="Loading product…" />;
  if (product.isError) return <ErrorBox message={errorMessage(product.error)} onRetry={product.refetch} />;

  const p = product.data;
  const reviews = p.reviews || []; // shown when the API includes them in GET /products/:id
  const maxQty = Math.max(1, p.stock_quantity);

  const onAdd = () => (user ? add.mutate() : navigate('/login'));
  const onReview = (e) => {
    e.preventDefault();
    if (!review.comment.trim()) return setReviewError('Write a short comment before submitting.');
    setReviewError('');
    submitReview.mutate();
  };

  return (
    <section>
      <p className="muted"><Link to="/">← Back to products</Link></p>
      <div className="detail card">
        <div className="img big">{p.image_url && <img src={p.image_url} alt={p.name} />}</div>
        <div>
          <h1>{p.name}</h1>
          <p className="muted">{p.category_name || 'Uncategorized'}</p>
          <p>{p.description || 'No description yet.'}</p>
          <p className="price lg">{money(p.price)}</p>
          <p className="muted">{p.stock_quantity > 0 ? `In stock: ${p.stock_quantity}` : 'Out of stock'}</p>
          {!isAdmin && (
            <div className="row">
              <input className="qty" type="number" min="1" max={maxQty} value={quantity} aria-label="Quantity"
                onChange={(e) => setQuantity(Math.min(maxQty, Math.max(1, Number(e.target.value) || 1)))} />
              <button className="btn" disabled={p.stock_quantity < 1 || add.isPending} onClick={onAdd}>
                {add.isPending ? 'Adding…' : p.stock_quantity < 1 ? 'Out of stock' : 'Add to cart'}
              </button>
            </div>
          )}
        </div>
      </div>

      <h2>Reviews</h2>
      {reviews.length === 0 && <p className="muted">No reviews yet.</p>}
      {reviews.map((r) => (
        <div className="review" key={r.review_id}>
          <strong>{r.first_name ? `${r.first_name} ${r.last_name || ''}` : 'Customer'} · {r.rating} / 5</strong>
          <p>{r.comment}</p>
          <p className="muted">{formatDate(r.create_date)}</p>
        </div>
      ))}

      {user && !isAdmin ? (
        <form className="card review-form" onSubmit={onReview}>
          <label>Rating
            <select value={review.rating} onChange={(e) => setReview({ ...review, rating: e.target.value })}>
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} / 5</option>)}
            </select>
          </label>
          <label>Your review
            <input value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} placeholder="Write a review" />
          </label>
          {reviewError && <p className="field-error" role="alert">{reviewError}</p>}
          <button className="btn" disabled={submitReview.isPending}>{submitReview.isPending ? 'Submitting…' : 'Submit review'}</button>
        </form>
      ) : (
        <p className="hint">{isAdmin ? 'Admins cannot write reviews.' : <>Reviews need a logged-in customer. <Link to="/login">Log in</Link></>}</p>
      )}
    </section>
  );
}
