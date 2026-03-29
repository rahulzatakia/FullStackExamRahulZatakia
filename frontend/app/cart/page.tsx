'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { cartApi } from '@/utils/api';
import { useAuth } from '@/context/AuthContext';
import styles from '@/styles/Cart.module.css';

interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

interface Cart {
  items: CartItem[];
  totalPrice: number;
}

export default function CartPage() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    } else {
      setLoading(false);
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

  const handleUpdateQuantity = async (productId: string, quantity: number) => {
    try {
      await cartApi.updateItem(productId, quantity);
      fetchCart();
    } catch (err: any) {
      setError('Failed to update cart');
    }
  };

  const handleRemoveItem = async (productId: string) => {
    try {
      await cartApi.removeItem(productId);
      fetchCart();
    } catch (err: any) {
      setError('Failed to remove item');
    }
  };

  const handleClearCart = async () => {
    if (confirm('Clear entire cart?')) {
      try {
        await cartApi.clearCart();
        setCart({ items: [], totalPrice: 0 });
      } catch (err: any) {
        setError('Failed to clear cart');
      }
    }
  };

  if (!isAuthenticated) {
    return (
      <div className={styles.container}>
        <div className={styles.message}>
          <p>Please <Link href="/auth/login">login</Link> to view your cart</p>
        </div>
      </div>
    );
  }

  if (loading) return <div className={styles.container}>Loading...</div>;

  return (
    <div className={styles.container}>
      <h1>Shopping Cart</h1>

      {error && <div className={styles.error}>{error}</div>}

      {!cart || cart.items.length === 0 ? (
        <div className={styles.empty}>
          <p>Your cart is empty</p>
          <Link href="/products" className={styles.link}>
            Continue Shopping
          </Link>
        </div>
      ) : (
        <>
          <div className={styles.items}>
            {cart.items.map((item) => (
              <div key={item.productId} className={styles.item}>
                <img src={item.imageUrl} alt={item.name} />
                <div className={styles.itemInfo}>
                  <h3>{item.name}</h3>
                  <p>${item.price.toFixed(2)}</p>
                </div>
                <div className={styles.quantity}>
                  <button onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}>-</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}>+</button>
                </div>
                <div className={styles.subtotal}>
                  ${(item.price * item.quantity).toFixed(2)}
                </div>
                <button
                  onClick={() => handleRemoveItem(item.productId)}
                  className={styles.removeBtn}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className={styles.summary}>
            <h2>Total: ${cart.totalPrice.toFixed(2)}</h2>
            <button onClick={handleClearCart} className={styles.clearBtn}>
              Clear Cart
            </button>
            <Link href="/checkout" className={styles.checkoutBtn}>
              Proceed to Checkout
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
