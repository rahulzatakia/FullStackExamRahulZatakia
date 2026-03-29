'use client';

import React, { useState, useEffect, ReactNode } from 'react';
import { useAuth } from '@/context/AuthContext';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requiredRole }) => {
  const { isAuthenticated, user, isLoading } = useAuth();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      if (requiredRole) {
        setIsAuthorized(isAuthenticated && user?.role === requiredRole);
      } else {
        setIsAuthorized(isAuthenticated);
      }
    }
  }, [isAuthenticated, isLoading, user, requiredRole]);

  if (isLoading) return <div>Loading...</div>;
  if (!isAuthorized) return <div>Access Denied</div>;

  return <>{children}</>;
};
