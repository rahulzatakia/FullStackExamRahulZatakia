'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { productApi, cartApi } from '@/utils/api';
import { useAuth } from '@/context/AuthContext';
import styles from '@/styles/ProductDetail.module.css';

interface Product {
  _id: string;
  name: string;
  price: number;
  category: string;
  imageUrl: string;
  description: string;
  stock: number;
}

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addingToCart, setAddingToCart] = useState(false);
  const [success, setSuccess] = useState('');
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const response = await productApi.getProduct(id);
      setProduct(response.data);
    } catch (err: any) {
      setError('Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }

    setAddingToCart(true);
    setError('');
    setSuccess('');

    try {
      await cartApi.addItem({ productId: id, quantity });
      setSuccess('Added to cart!');
      setQuantity(1);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to add to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) return <div className={styles.container}>Loading...</div>;
  if (!product) return <div className={styles.container}>Product not found</div>;

  return (
    <div className={styles.container}>
      <div className={styles.detail}>
        <img src={product.imageUrl} alt={product.name} />

        <div className={styles.info}>
          <h1>{product.name}</h1>
          <p className={styles.category}>{product.category}</p>
          <p className={styles.description}>{product.description}</p>

          <div className={styles.pricing}>
            <span className={styles.price}>${product.price.toFixed(2)}</span>
            <span className={styles.stock}>
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </div>

          {error && <div className={styles.error}>{error}</div>}
          {success && <div className={styles.success}>{success}</div>}

          <div className={styles.addToCart}>
            <input
              type="number"
              min="1"
              max={product.stock}
              value={quantity}
              onChange={(e) => setQuantity(Math.min(parseInt(e.target.value) || 1, product.stock))}
              disabled={product.stock === 0 || addingToCart}
            />
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0 || addingToCart}
            >
              {addingToCart ? 'Adding...' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
