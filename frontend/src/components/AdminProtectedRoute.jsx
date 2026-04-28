import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AdminProtectedRoute = ({ children, redirectTo = '/signin' }) => {
  const navigate = useNavigate();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const role = localStorage.getItem('role') || sessionStorage.getItem('role');
    if (role === 'ADMIN') {
      setAllowed(true);
    } else {
      navigate(redirectTo, { replace: true });
    }
  }, [navigate, redirectTo]);

  if (!allowed) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  return children;
};

export default AdminProtectedRoute;
