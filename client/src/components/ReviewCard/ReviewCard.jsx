import './ReviewCard.css';

const ReviewCard = ({ review }) => {
  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <i
        key={i}
        className={`fa-${i < rating ? 'solid' : 'regular'} fa-star`}
        style={{ color: i < rating ? '#FFD700' : 'var(--color-text-muted)' }}
      ></i>
    ));
  };

  return (
    <div className="review-card glass-card" id={`review-${review._id}`}>
      <div className="review-header">
        <div className="review-avatar">
          {review.userPhoto ? (
            <img src={review.userPhoto} alt={review.userName} />
          ) : (
            <div className="review-avatar-placeholder">
              {review.userName?.charAt(0)?.toUpperCase()}
            </div>
          )}
        </div>
        <div className="review-user-info">
          <h5>{review.userName}</h5>
          <div className="review-stars">{renderStars(review.rating)}</div>
        </div>
      </div>
      <p className="review-comment">&ldquo;{review.comment}&rdquo;</p>
      <span className="review-date">
        {new Date(review.createdAt).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })}
      </span>
    </div>
  );
};

export default ReviewCard;
