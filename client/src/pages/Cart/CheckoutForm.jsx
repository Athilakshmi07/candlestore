import { useState } from 'react';
import { useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';
import Swal from 'sweetalert2';
import { createOrder } from '../../services/api';

const CheckoutForm = ({ orderData, onSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      // Stripe.js has not yet loaded.
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);

    // Confirm the payment
    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required', // We don't want to redirect unless necessary
    });

    if (error) {
      setErrorMessage(error.message);
      setIsProcessing(false);
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      // Payment succeeded! Create the order in our database
      try {
        await createOrder({
          ...orderData,
          paymentIntentId: paymentIntent.id,
        });
        
        Swal.fire({
          icon: 'success',
          title: 'Payment Successful! 🎉',
          text: 'Your candles are on their way!',
          background: '#1A1A2E',
          color: '#FAF3E0',
          confirmButtonColor: '#D4A373',
        });
        
        onSuccess(); // Clear cart and redirect
      } catch (err) {
        Swal.fire({
          icon: 'error',
          title: 'Order Creation Failed',
          text: 'Your payment was successful, but we failed to create the order record. Please contact support.',
          background: '#1A1A2E',
          color: '#FAF3E0',
          confirmButtonColor: '#D4A373',
        });
      }
      setIsProcessing(false);
    } else {
      setErrorMessage('Unexpected state. Please contact support.');
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="stripe-checkout-form">
      <h3 style={{ marginBottom: 'var(--space-md)' }}>Payment Details</h3>
      <PaymentElement />
      {errorMessage && <div className="form-error" style={{ marginTop: 'var(--space-sm)' }}>{errorMessage}</div>}
      
      <button 
        disabled={isProcessing || !stripe || !elements} 
        type="submit" 
        className="btn-primary-custom checkout-btn" 
        style={{ marginTop: 'var(--space-lg)' }}
      >
        <i className={`fa-solid fa-${isProcessing ? 'spinner fa-spin' : 'lock'}`}></i>
        {isProcessing ? ' Processing Payment...' : ` Pay $${orderData.totalPrice.toFixed(2)}`}
      </button>
    </form>
  );
};

export default CheckoutForm;
