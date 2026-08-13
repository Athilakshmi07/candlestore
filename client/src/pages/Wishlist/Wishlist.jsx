import { useState, useEffect } from 'react';
import { Fade } from 'react-awesome-reveal';
import { useAuth } from '../../contexts/AuthProvider';
import { getProductById } from '../../services/api';
import ProductCard from '../../components/ProductCard/ProductCard';
import Spinner from '../../components/Spinner/Spinner';
import './Wishlist.css';

const Wishlist = () => {
  const { dbUser } = useAuth();
  const [wishlistProducts, setWishlistProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWishlistProducts = async () => {
      if (!dbUser?.wishlist || dbUser.wishlist.length === 0) {
        setWishlistProducts([]);
        setLoading(false);
        return;
      }
      
      setLoading(true);
      try {
        // Fetch all products in the wishlist
        const productPromises = dbUser.wishlist.map(id => getProductById(id));
        const responses = await Promise.all(productPromises);
        setWishlistProducts(responses.map(res => res.data));
      } catch (err) {
        console.error('Error fetching wishlist products', err);
      } finally {
        setLoading(false);
      }
    };

    fetchWishlistProducts();
  }, [dbUser?.wishlist]);

  return (
    <div className="wishlist-page">
      <div className="container" style={{ marginTop: '2rem', minHeight: '60vh' }}>
        <Fade direction="down" triggerOnce>
          <div className="wishlist-header">
            <h1>My Wishlist</h1>
            <p>Your favorite candles, saved for later.</p>
          </div>
        </Fade>

        {loading ? (
          <Spinner />
        ) : wishlistProducts.length === 0 ? (
          <Fade>
            <div className="empty-wishlist glass-card">
              <i className="fa-regular fa-heart" style={{ fontSize: '3rem', color: 'var(--primary)', marginBottom: '1rem' }}></i>
              <h2>Your wishlist is empty</h2>
              <p>Looks like you haven't saved any candles yet. Explore our collection to find your favorites!</p>
              <a href="/explore" className="btn-primary-custom" style={{ display: 'inline-block', marginTop: '1rem' }}>Explore Candles</a>
            </div>
          </Fade>
        ) : (
          <Fade triggerOnce>
            <div className="wishlist-grid">
              {wishlistProducts.map(product => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </Fade>
        )}
      </div>
    </div>
  );
};

export default Wishlist;
