'use client';

import React from 'react';
import { AuthProvider } from '@/context/AuthContext';
import { Header } from '@/components/Header';
import '@/styles/globals.css';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>E-Commerce Store</title>
      </head>
      <body>
        <AuthProvider>
          <Header />
          <main>
            {children}
          </main>
          <footer>
            <p>&copy; 2024 E-Commerce Store. All rights reserved.</p>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
