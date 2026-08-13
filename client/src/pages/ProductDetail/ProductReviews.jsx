import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { getReviews, createReview, uploadImage } from '../../services/api';
import { useAuth } from '../../contexts/AuthProvider';
import ReactStars from 'react-rating-stars-component';

const ProductReviews = ({ productId }) => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [imageFiles, setImageFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  const fetchReviews = async () => {
    try {
      const res = await getReviews(productId);
      setReviews(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      return Swal.fire({ icon: 'warning', title: 'Login Required', text: 'You must be logged in to leave a review.', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373' });
    }
    if (!comment.trim()) {
      return Swal.fire({ icon: 'error', title: 'Error', text: 'Please enter a comment', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373' });
    }

    try {
      setSubmitting(true);
      let imageUrls = [];
      if (imageFiles && imageFiles.length > 0) {
        for (let i = 0; i < imageFiles.length; i++) {
          const formData = new FormData();
          formData.append('image', imageFiles[i]);
          const uploadRes = await uploadImage(formData);
          imageUrls.push(uploadRes.data.url);
        }
      }

      const reviewData = {
        productId,
        userEmail: user.email,
        userName: user.displayName || 'User',
        userPhoto: user.photoURL || '',
        rating,
        comment,
        images: imageUrls
      };

      await createReview(reviewData);
      
      Swal.fire({ icon: 'success', title: 'Review Submitted!', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373', timer: 1500, showConfirmButton: false });
      
      setComment('');
      setRating(5);
      setImageFiles([]);
      fetchReviews(); // refresh
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Error', text: err.response?.data?.message || 'Failed to submit review', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="product-reviews-section glass-card" style={{ marginTop: '3rem', padding: '2rem', borderRadius: 'var(--radius-lg)' }}>
      <h2>Customer Reviews</h2>
      
      {/* Review Form */}
      {user ? (
        <form onSubmit={handleSubmit} style={{ margin: '2rem 0', padding: '1.5rem', background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius-md)' }}>
          <h4>Write a Review</h4>
          <div style={{ marginBottom: '1rem' }}>
            <ReactStars count={5} value={rating} onChange={setRating} size={24} activeColor="#D4A373" />
          </div>
          <div className="form-group" style={{ marginBottom: '1rem' }}>
            <textarea className="form-input" rows="3" placeholder="What did you think about this candle?" value={comment} onChange={e => setComment(e.target.value)} required></textarea>
          </div>
          <div className="form-group" style={{ marginBottom: '1rem' }}>
            <label className="form-label">Upload Photos (Optional)</label>
            <input type="file" accept="image/*" multiple className="form-input" onChange={e => setImageFiles(Array.from(e.target.files))} />
            {imageFiles.length > 0 && <small style={{ color: 'var(--text-light)', display: 'block', marginTop: '5px' }}>{imageFiles.length} file(s) selected</small>}
          </div>
          <button type="submit" className="btn-primary-custom" disabled={submitting}>
            <i className={`fa-solid fa-${submitting ? 'spinner fa-spin' : 'paper-plane'}`}></i> {submitting ? 'Submitting...' : 'Submit Review'}
          </button>
        </form>
      ) : (
        <div style={{ margin: '2rem 0', padding: '1.5rem', background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
          <p>Please login to leave a review.</p>
        </div>
      )}

      {/* Reviews List */}
      {loading ? (
        <p>Loading reviews...</p>
      ) : reviews.length > 0 ? (
        <div className="reviews-list" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {reviews.map(r => (
            <div key={r._id} className="review-card" style={{ padding: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <img src={r.userPhoto || `https://ui-avatars.com/api/?name=${r.userName}&background=D4A373&color=fff`} alt={r.userName} style={{ width: '40px', height: '40px', borderRadius: '50%' }} />
                <div>
                  <h4 style={{ margin: 0 }}>{r.userName}</h4>
                  <ReactStars count={5} value={r.rating} size={16} edit={false} activeColor="#D4A373" />
                </div>
              </div>
              <p style={{ color: 'var(--text-light)', lineHeight: '1.6' }}>{r.comment}</p>
              {((r.images && r.images.length > 0) || r.image) && (
                <div style={{ display: 'flex', gap: '10px', marginTop: '1rem', flexWrap: 'wrap' }}>
                  {(r.images || [r.image]).filter(Boolean).map((img, idx) => (
                    <img key={idx} src={img} alt={`Review photo ${idx + 1}`} style={{ width: '150px', height: '150px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p style={{ color: 'var(--text-light)' }}>No reviews yet. Be the first to review!</p>
      )}
    </div>
  );
};

export default ProductReviews;
