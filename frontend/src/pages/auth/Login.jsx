import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(formData.email, formData.password);

    if (result.success) {
      // Navigate to home, which will redirect based on role
      navigate('/');
    } else {
      setError(result.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-clinical-900 via-clinical-800 to-clinical-700">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-clinical-800 to-clinical-900 p-12 items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">
            <circle cx="300" cy="300" r="200" fill="currentColor" className="text-medical-accent" />
            <circle cx="700" cy="700" r="150" fill="currentColor" className="text-medical-secondary" />
            <circle cx="500" cy="500" r="100" fill="currentColor" className="text-medical-primary" />
          </svg>
        </div>
        <div className="relative z-10 text-white">
          <div className="mb-8">
            <div className="bg-white p-4 rounded-2xl inline-block mb-6 shadow-2xl">
              <svg className="w-16 h-16" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                <circle cx="35" cy="45" r="22" fill="#5A9FA8" />
                <circle cx="55" cy="32" r="18" fill="#7AB8BF" />
                <circle cx="58" cy="55" r="25" fill="#2C5F6F" />
              </svg>
            </div>
            <h1 className="text-5xl font-bold mb-4">MediCare Portal</h1>
            <p className="text-xl text-clinical-200 mb-8">Your Healthcare Management System</p>
            <div className="space-y-4 text-clinical-300">
              <div className="flex items-center space-x-3">
                <svg className="w-6 h-6 text-medical-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Easy online appointment booking</span>
              </div>
              <div className="flex items-center space-x-3">
                <svg className="w-6 h-6 text-medical-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Secure patient records management</span>
              </div>
              <div className="flex items-center space-x-3">
                <svg className="w-6 h-6 text-medical-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>24/7 access to your health information</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 border-t-4 border-medical-accent">
            {/* Mobile Logo */}
            <div className="lg:hidden text-center mb-8">
              <div className="bg-white p-3 rounded-xl inline-block mb-4 border-2 border-clinical-200">
                <svg className="w-12 h-12" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="35" cy="45" r="22" fill="#5A9FA8" />
                  <circle cx="55" cy="32" r="18" fill="#7AB8BF" />
                  <circle cx="58" cy="55" r="25" fill="#2C5F6F" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-clinical-900">MediCare Portal</h2>
            </div>

            <div className="mb-8">
              <h2 className="text-3xl font-bold text-clinical-900 mb-2">Welcome Back</h2>
              <p className="text-clinical-600">Sign in to access your healthcare portal</p>
            </div>

            {error && (
              <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg">
                <div className="flex">
                  <svg className="w-5 h-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-clinical-900 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="w-5 h-5 text-clinical-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                    </svg>
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    className="medical-input pl-10"
                    placeholder="your.email@example.com"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-clinical-900 mb-2">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="w-5 h-5 text-clinical-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    className="medical-input pl-10"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-medical-primary w-full"
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Signing in...
                  </span>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-sm text-clinical-600">
                Don't have an account?{' '}
                <Link to="/signup" className="font-semibold text-medical-primary hover:text-clinical-700 transition-colors">
                  Create Account
                </Link>
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-clinical-200 text-center">
              <p className="text-xs text-clinical-500">
                By signing in, you agree to our Terms of Service and Privacy Policy
              </p>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-white">
            Need help? <a href="#" className="font-semibold hover:text-medical-accent transition-colors">Contact Support</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
