'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import styles from '@/styles/Header.module.css';

export const Header: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <Link href="/" className={styles.logo}>
          <h1>🛍️ E-Commerce</h1>
        </Link>

        <nav className={styles.nav}>
          <Link href="/products">Products</Link>
          <Link href="/cart">Cart</Link>
          {isAuthenticated && (
            <>
              <Link href="/orders">Orders</Link>
              {user?.role === 'admin' && <Link href="/reports">Reports</Link>}
            </>
          )}
        </nav>

        <div className={styles.auth}>
          {isAuthenticated ? (
            <>
              <span>Welcome, {user?.name}</span>
              <button onClick={logout} className={styles.logoutBtn}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/auth/login" className={styles.authLink}>
                Login
              </Link>
              <Link href="/auth/register" className={styles.authLink}>
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
