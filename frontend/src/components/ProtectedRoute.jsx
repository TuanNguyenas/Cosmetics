import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { isAuthenticated } from '../api/authService.js';

const ProtectedRoute = ({children, redirectTo = '/signin'}) => {
  const navigate = useNavigate();
  const [shouldRender, setShouldRender] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    // Check authentication only once
    const checkAuth = () => {
      const authenticated = isAuthenticated();
      
      if (!authenticated) {
        // User is not authenticated, redirect to sign in
        navigate(redirectTo, { replace: true });
        return;
      }
      
      // User is authenticated, allow rendering
      setShouldRender(true);
      setIsChecking(false);
    };

    checkAuth();
  }, [navigate, redirectTo]); // Include dependencies

  // Show loading state while checking authentication
  if (isChecking || !shouldRender) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
        <span className="ml-3 text-gray-600">Checking authentication...</span>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute; 