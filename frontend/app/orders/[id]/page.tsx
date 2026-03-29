'use client';

import React, { useState, useEffect } from 'react';
import { orderApi } from '@/utils/api';
import { useAuth } from '@/context/AuthContext';
import styles from '@/styles/OrderDetail.module.css';

interface OrderItem {
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

interface Order {
  id: string;
  status: string;
  totalAmount: number;
  shippingAddress: string;
  createdAt: string;
  items: OrderItem[];
}

export default function OrderDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrder();
    }
  }, [isAuthenticated, id]);

  const fetchOrder = async () => {
    setLoading(true);
    try {
      const response = await orderApi.getOrder(id);
      setOrder(response.data);
    } catch (err: any) {
      setError('Failed to load order');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className={styles.container}>Loading...</div>;
  if (!order) return <div className={styles.container}>Order not found</div>;

  return (
    <div className={styles.container}>
      <h1>Order #{order.id}</h1>

      {error && <div className={styles.error}>{error}</div>}

      <div className={styles.orderInfo}>
        <div className={styles.section}>
          <h2>Order Status</h2>
          <div className={styles.statusBadge}>{order.status}</div>
          <p><strong>Order Date:</strong> {new Date(order.createdAt).toLocaleDateString()}</p>
          <p><strong>Shipping Address:</strong> {order.shippingAddress}</p>
        </div>

        <div className={styles.section}>
          <h2>Items</h2>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Product</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, idx) => (
                <tr key={idx}>
                  <td>{item.productName}</td>
                  <td>{item.quantity}</td>
                  <td>${item.unitPrice.toFixed(2)}</td>
                  <td>${item.subtotal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={styles.section}>
          <h2>Total Amount</h2>
          <div className={styles.total}>
            ${order.totalAmount.toFixed(2)}
          </div>
        </div>
      </div>
    </div>
  );
}
