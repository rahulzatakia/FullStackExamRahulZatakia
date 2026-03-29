'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { orderApi } from '@/utils/api';
import { useAuth } from '@/context/AuthContext';
import styles from '@/styles/Orders.module.css';

interface Order {
  id: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  itemCount: number;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrders();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await orderApi.getOrders();
      setOrders(response.data.orders);
    } catch (err: any) {
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className={styles.container}>
        <div className={styles.message}>
          <p>Please <Link href="/auth/login">login</Link> to view your orders</p>
        </div>
      </div>
    );
  }

  if (loading) return <div className={styles.container}>Loading...</div>;

  return (
    <div className={styles.container}>
      <h1>My Orders</h1>

      {error && <div className={styles.error}>{error}</div>}

      {orders.length === 0 ? (
        <div className={styles.empty}>
          <p>You haven't placed any orders yet</p>
          <Link href="/products" className={styles.link}>
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className={styles.ordersList}>
          {orders.map((order) => (
            <Link key={order.id} href={`/orders/${order.id}`}>
              <div className={styles.orderCard}>
                <div className={styles.orderHeader}>
                  <h3>Order #{order.id}</h3>
                  <span className={styles.status}>{order.status}</span>
                </div>
                <div className={styles.orderDetails}>
                  <p><strong>Date:</strong> {new Date(order.createdAt).toLocaleDateString()}</p>
                  <p><strong>Items:</strong> {order.itemCount}</p>
                  <p><strong>Total:</strong> ${order.totalAmount.toFixed(2)}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
