
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';

const Index = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading) {
      if (user) {
        // Redirect based on user role
        navigate(user.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
      } else {
        // Redirect to login if not authenticated
        navigate('/login', { replace: true });
      }
    }
  }, [user, loading, navigate]);

  return <LoadingSpinner />;
};

export default Index;
