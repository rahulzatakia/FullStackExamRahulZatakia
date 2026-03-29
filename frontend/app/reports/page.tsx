'use client';

import React, { useState, useEffect } from 'react';
import { reportApi } from '@/utils/api';
import { useAuth } from '@/context/AuthContext';
import styles from '@/styles/Reports.module.css';

type DailyRow = { date: string; revenue: string | number; order_count?: number };
type SpenderRow = { name: string; total_spent: string | number; total_orders?: number };
type ProductRevRow = {
  product_name: string;
  total_revenue: string | number;
  total_quantity_sold?: string | number;
};
type CategoryRow = { category: string; revenue: number; unitsSold: number };

type ReportsPayload = {
  dailyRevenue: { data: DailyRow[] };
  topSpenders: { data: SpenderRow[] };
  productRevenue: { data: ProductRevRow[] };
  categorySummary: { data: CategoryRow[] };
};

export default function ReportsPage() {
  const [reports, setReports] = useState<ReportsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      fetchReports();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const response = await reportApi.getAll();
      setReports(response.data as ReportsPayload);
    } catch {
      setError('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className={styles.container}>
        <div className={styles.message}>
          <p>Please login to view reports</p>
        </div>
      </div>
    );
  }

  if (user?.role !== 'admin') {
    return (
      <div className={styles.container}>
        <div className={styles.message}>
          <p>Only admins can view reports</p>
        </div>
      </div>
    );
  }

  if (loading) return <div className={styles.container}>Loading reports...</div>;

  if (!reports) {
    return (
      <div className={styles.container}>
        <div className={styles.message}>
          <p>No data available</p>
        </div>
      </div>
    );
  }

  const dailyRows = reports.dailyRevenue?.data ?? [];
  const spenderRows = reports.topSpenders?.data ?? [];
  const productRows = reports.productRevenue?.data ?? [];
  const categoryRows = reports.categorySummary?.data ?? [];

  return (
    <div className={styles.container}>
      <h1>Business Analytics Reports</h1>

      {error && <div className={styles.error}>{error}</div>}

      <div className={styles.reportsGrid}>
        <div className={styles.report}>
          <h2>Daily Revenue (Last 7 Days)</h2>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Orders</th>
                <th>Revenue</th>
              </tr>
            </thead>
            <tbody>
              {dailyRows.length === 0 ? (
                <tr>
                  <td colSpan={3}>
                    No orders in this period.
                  </td>
                </tr>
              ) : (
                dailyRows.map((item, idx) => (
                  <tr key={idx}>
                    <td>{new Date(item.date).toLocaleDateString()}</td>
                    <td>{item.order_count ?? '—'}</td>
                    <td>${Number(item.revenue).toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className={styles.report}>
          <h2>Top Spenders</h2>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Total Spent</th>
              </tr>
            </thead>
            <tbody>
              {spenderRows.map((item, idx) => (
                <tr key={idx}>
                  <td>{item.name}</td>
                  <td>${Number(item.total_spent).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={styles.report}>
          <h2>Product Revenue</h2>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Product</th>
                <th>Revenue</th>
              </tr>
            </thead>
            <tbody>
              {productRows.length === 0 ? (
                <tr>
                  <td colSpan={2}>No sales recorded yet.</td>
                </tr>
              ) : (
                productRows.map((item, idx) => (
                  <tr key={idx}>
                    <td>{item.product_name}</td>
                    <td>${Number(item.total_revenue).toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className={styles.report}>
          <h2>Sales by Category</h2>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Category</th>
                <th>Units Sold</th>
                <th>Revenue</th>
              </tr>
            </thead>
            <tbody>
              {categoryRows.length === 0 ? (
                <tr>
                  <td colSpan={3}>
                    No category sales yet (records are added at checkout).
                  </td>
                </tr>
              ) : (
                categoryRows.map((item, idx) => (
                  <tr key={idx}>
                    <td>{item.category}</td>
                    <td>{item.unitsSold}</td>
                    <td>${Number(item.revenue).toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
