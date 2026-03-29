'use client';

import React from 'react';
import Link from 'next/link';
import styles from '@/styles/Home.module.css';

export default function HomePage() {
  return (
    <div className={styles.container}>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <h1>Welcome to E-Commerce Store</h1>
          <p>Discover amazing products at great prices</p>
          <Link href="/products" className={styles.ctaButton}>
            Start Shopping
          </Link>
        </div>
      </section>

      <section className={styles.features}>
        <div className={styles.featureCard}>
          <div className={styles.featureIcon}>🛍️</div>
          <h3>Wide Selection</h3>
          <p>Browse thousands of quality products across multiple categories</p>
        </div>

        <div className={styles.featureCard}>
          <div className={styles.featureIcon}>🚚</div>
          <h3>Fast Shipping</h3>
          <p>Get your orders delivered quickly to your doorstep</p>
        </div>

        <div className={styles.featureCard}>
          <div className={styles.featureIcon}>💳</div>
          <h3>Secure Checkout</h3>
          <p>Safe and secure payment processing</p>
        </div>

        <div className={styles.featureCard}>
          <div className={styles.featureIcon}>🔒</div>
          <h3>Protected Account</h3>
          <p>Your data is secure with our encryption</p>
        </div>
      </section>

      <section className={styles.cta}>
        <h2>Ready to Shop?</h2>
        <p>Find exactly what you're looking for</p>
        <Link href="/products" className={styles.primaryButton}>
          Browse Products
        </Link>
      </section>
    </div>
  );
}
