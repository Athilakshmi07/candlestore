import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Fade } from 'react-awesome-reveal';
import Swal from 'sweetalert2';
import { useAuth } from '../../contexts/AuthProvider';
import './Auth.css';

const Login = () => {
  const { signInWithGoogle, loginWithEmail } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';
  const [authError, setAuthError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const handleGoogleSignIn = async () => {
    try {
      setAuthError('');
      await signInWithGoogle();
      Swal.fire({
        icon: 'success',
        title: 'Welcome Back! 🕯️',
        background: '#1A1A2E',
        color: '#FAF3E0',
        confirmButtonColor: '#D4A373',
        timer: 1500,
        showConfirmButton: false,
      });
      navigate(from, { replace: true });
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const onSubmit = async (data) => {
    try {
      setAuthError('');
      await loginWithEmail(data.email, data.password);
      Swal.fire({
        icon: 'success',
        title: 'Welcome Back! 🕯️',
        background: '#1A1A2E',
        color: '#FAF3E0',
        confirmButtonColor: '#D4A373',
        timer: 1500,
        showConfirmButton: false,
      });
      navigate(from, { replace: true });
    } catch (err) {
      setAuthError(err.message?.replace('Firebase: ', '') || 'Login failed');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg-effects">
        <div className="auth-orb auth-orb-1"></div>
        <div className="auth-orb auth-orb-2"></div>
      </div>
      <div className="container">
        <Fade triggerOnce>
          <div className="auth-card glass-card" id="login-card">
            <div className="auth-card-header">
              <span className="auth-icon">🕯️</span>
              <h2>Welcome Back</h2>
              <p>Sign in to continue your candle journey</p>
            </div>

            {authError && (
              <div className="auth-error">
                <i className="fa-solid fa-circle-exclamation"></i>
                {authError}
              </div>
            )}

            <button
              className="google-sign-in-btn"
              onClick={handleGoogleSignIn}
              id="google-sign-in"
            >
              <svg viewBox="0 0 24 24" width="20" height="20">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Sign in with Google
            </button>

            <div className="auth-divider">
              <span>or continue with email</span>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} id="login-form">
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="name@example.com"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' },
                  })}
                  id="login-email"
                />
                {errors.email && <span className="form-error">{errors.email.message}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="••••••••"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Minimum 6 characters' },
                  })}
                  id="login-password"
                />
                {errors.password && <span className="form-error">{errors.password.message}</span>}
              </div>

              <button
                type="submit"
                className="btn-primary-custom auth-submit-btn"
                disabled={isSubmitting}
                id="login-submit"
              >
                {isSubmitting ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <p className="auth-switch">
              Don&apos;t have an account?{' '}
              <Link to="/register">Create one</Link>
            </p>
          </div>
        </Fade>
      </div>
    </div>
  );
};

export default Login;
