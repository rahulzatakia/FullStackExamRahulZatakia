'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { cartApi, orderApi } from '@/utils/api';
import { useAuth } from '@/context/AuthContext';
import styles from '@/styles/Checkout.module.css';

interface CartData {
  items: any[];
  totalPrice: number;
}

export default function CheckoutPage() {
  const [cart, setCart] = useState<CartData | null>(null);
  const [shippingAddress, setShippingAddress] = useState('');
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    } else {
      router.push('/auth/login');
    }
  }, [isAuthenticated]);

  const fetchCart = async () => {
    setLoading(true);
    try {
      const response = await cartApi.getCart();
      setCart(response.data);
    } catch (err: any) {
      setError('Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await orderApi.checkout({ shippingAddress });
      setSuccess('Order placed successfully!');
      setTimeout(() => {
        router.push(`/orders/${response.data.orderId}`);
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Checkout failed');
    } finally {
      setCheckoutLoading(false);
    }
  };

  if (loading) return <div className={styles.container}>Loading...</div>;

  if (!cart || cart.items.length === 0) {
    return (
      <div className={styles.container}>
        <div className={styles.empty}>
          <h2>Your cart is empty</h2>
          <p>Add items before checking out</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1>Checkout</h1>

      <div className={styles.content}>
        <div className={styles.orderSummary}>
          <h2>Order Summary</h2>
          {cart.items.map((item) => (
            <div key={item.productId} className={styles.summaryItem}>
              <span>{item.name} x{item.quantity}</span>
              <span>${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div className={styles.total}>
            <strong>Total: ${cart.totalPrice.toFixed(2)}</strong>
          </div>
        </div>

        <form onSubmit={handleCheckout} className={styles.form}>
          <h2>Shipping Information</h2>

          {error && <div className={styles.error}>{error}</div>}
          {success && <div className={styles.success}>{success}</div>}

          <div className={styles.formGroup}>
            <label>Shipping Address:</label>
            <textarea
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              placeholder="Enter your shipping address..."
              required
              rows={4}
            />
          </div>

          <button type="submit" disabled={checkoutLoading} className={styles.submitBtn}>
            {checkoutLoading ? 'Processing...' : 'Place Order'}
          </button>
        </form>
      </div>
    </div>
  );
}
