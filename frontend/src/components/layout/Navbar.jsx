import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMobileMenuOpen(false);
  };

  // Don't show navbar on auth pages
  const authPages = ['/login', '/signup'];
  if (authPages.includes(location.pathname) || !user) {
    return null;
  }

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <nav className="bg-gradient-to-r from-medical-navy via-clinical-900 to-medical-dark shadow-lg border-b-4 border-medical-accent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          {/* Logo and Brand */}
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <div className="flex items-center space-x-3">
                {/* Logo */}
                <div className="bg-white p-2 rounded-lg shadow-lg">
                  <svg className="w-10 h-10" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                    {/* Navy circle */}
                    <circle cx="30" cy="65" r="20" fill="#1B3A52"/>
                    {/* Teal circle top */}
                    <circle cx="40" cy="30" r="18" fill="#5B9B9F"/>
                    {/* Cyan/teal pill shape */}
                    <ellipse cx="60" cy="50" rx="15" ry="35" fill="#69B3B9" transform="rotate(45 60 50)"/>
                    {/* Navy bottom right circle */}
                    <circle cx="70" cy="70" r="18" fill="#1B3A52"/>
                  </svg>
                </div>
                <div className="hidden sm:block">
                  <h1 className="text-xl font-bold text-white">
                    MediCare Portal
                  </h1>
                  <p className="text-xs text-clinical-200">Healthcare Management</p>
                </div>
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:ml-8 md:flex md:space-x-1">
              {user.role === 'patient' && (
                <>
                  <Link
                    to="/patient/dashboard"
                    className="inline-flex items-center px-4 pt-1 text-sm font-medium text-white hover:bg-clinical-800 rounded-t-lg transition-colors border-b-2 border-transparent hover:border-medical-accent"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                    Dashboard
                  </Link>
                  <Link
                    to="/patient/book"
                    className="inline-flex items-center px-4 pt-1 text-sm font-medium text-white hover:bg-clinical-800 rounded-t-lg transition-colors border-b-2 border-transparent hover:border-medical-accent"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Book Appointment
                  </Link>
                  <Link
                    to="/patient/appointments"
                    className="inline-flex items-center px-4 pt-1 text-sm font-medium text-white hover:bg-clinical-800 rounded-t-lg transition-colors border-b-2 border-transparent hover:border-medical-accent"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    My Appointments
                  </Link>
                </>
              )}
              {user.role === 'doctor' && (
                <>
                  <Link
                    to="/doctor/dashboard"
                    className="inline-flex items-center px-4 pt-1 text-sm font-medium text-white hover:bg-clinical-800 rounded-t-lg transition-colors border-b-2 border-transparent hover:border-medical-accent"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    Dashboard
                  </Link>
                  <Link
                    to="/doctor/slots"
                    className="inline-flex items-center px-4 pt-1 text-sm font-medium text-white hover:bg-clinical-800 rounded-t-lg transition-colors border-b-2 border-transparent hover:border-medical-accent"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Manage Slots
                  </Link>
                  <Link
                    to="/doctor/appointments"
                    className="inline-flex items-center px-4 pt-1 text-sm font-medium text-white hover:bg-clinical-800 rounded-t-lg transition-colors border-b-2 border-transparent hover:border-medical-accent"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 7l2 2 4-4" />
                    </svg>
                    Appointments
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Desktop Right Side - User Info & Logout */}
          <div className="hidden md:flex items-center space-x-4">
            <div className="flex items-center bg-clinical-800 rounded-lg px-4 py-2">
              <svg className="w-5 h-5 text-medical-accent mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <div className="text-right mr-3">
                <p className="text-sm font-medium text-white">{user.name}</p>
                <p className="text-xs text-clinical-300 capitalize">{user.role}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="inline-flex items-center px-4 py-2 border-2 border-white text-sm font-medium rounded-lg text-white hover:bg-white hover:text-clinical-900 transition-all"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Logout
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={toggleMobileMenu}
              className="inline-flex items-center justify-center p-2 rounded-md text-white hover:bg-clinical-800 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-medical-accent"
            >
              <span className="sr-only">Open main menu</span>
              {!mobileMenuOpen ? (
                <svg className="block h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              ) : (
                <svg className="block h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-clinical-900 border-t border-clinical-700">
          <div className="px-2 pt-2 pb-3 space-y-1">
            {/* User Info */}
            <div className="flex items-center px-3 py-3 bg-clinical-800 rounded-lg mb-3">
              <svg className="w-8 h-8 text-medical-accent mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <div>
                <p className="text-sm font-medium text-white">{user.name}</p>
                <p className="text-xs text-clinical-300 capitalize">{user.role}</p>
              </div>
            </div>

            {/* Navigation Links */}
            {user.role === 'patient' && (
              <>
                <Link
                  to="/patient/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center px-3 py-3 text-base font-medium text-white hover:bg-clinical-800 rounded-lg transition-colors"
                >
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                  Dashboard
                </Link>
                <Link
                  to="/patient/book"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center px-3 py-3 text-base font-medium text-white hover:bg-clinical-800 rounded-lg transition-colors"
                >
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Book Appointment
                </Link>
                <Link
                  to="/patient/appointments"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center px-3 py-3 text-base font-medium text-white hover:bg-clinical-800 rounded-lg transition-colors"
                >
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  My Appointments
                </Link>
              </>
            )}
            {user.role === 'doctor' && (
              <>
                <Link
                  to="/doctor/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center px-3 py-3 text-base font-medium text-white hover:bg-clinical-800 rounded-lg transition-colors"
                >
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  Dashboard
                </Link>
                <Link
                  to="/doctor/slots"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center px-3 py-3 text-base font-medium text-white hover:bg-clinical-800 rounded-lg transition-colors"
                >
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Manage Slots
                </Link>
                <Link
                  to="/doctor/appointments"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center px-3 py-3 text-base font-medium text-white hover:bg-clinical-800 rounded-lg transition-colors"
                >
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 7l2 2 4-4" />
                  </svg>
                  Appointments
                </Link>
              </>
            )}

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-3 py-3 text-base font-medium text-white bg-clinical-800 hover:bg-clinical-700 rounded-lg transition-colors mt-3"
            >
              <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
