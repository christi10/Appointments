import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const Home = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  // Redirect based on user role
  if (user.role === 'patient') {
    return <Navigate to="/patient/dashboard" />;
  }

  if (user.role === 'doctor') {
    return <Navigate to="/doctor/dashboard" />;
  }

  return <Navigate to="/login" />;
};

export default Home;
