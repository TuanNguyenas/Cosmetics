import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './AdminLayout.css';

const AdminSidebar = ({ onNavigate }) => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Xác định menu item nào đang active dựa trên route hiện tại
  const getActiveMenu = () => {
    const path = location.pathname;
    if (path.includes('/admin/advertisements') || path.includes('/admin/advertisement')) {
      return 'advertisements';
    } else if (path.includes('/admin/orders') || path.includes('/admin/order')) {
      return 'orders';
    } else if (path.includes('/admin/products') || path.includes('/admin/product')) {
      return 'products';
    } else if (path.includes('/admin/customers') || path.includes('/admin/customer')) {
      return 'customers';
    } else if (path.includes('/admin/dashboard') || path === '/admin') {
      return 'dashboard';
    }
    return 'dashboard'; // default
  };

  const activeMenu = getActiveMenu();

  const MenuItem = ({ icon, label, active, onClick }) => (
    <div className={`al-sidebar-item ${active ? 'active' : ''}`} onClick={onClick}>
      <span className="al-icon">{icon}</span>
      <span className="al-label">{label}</span>
    </div>
  );

  return (
    <aside className="al-sidebar">
      <div
        className="al-brand"
        onClick={() => (onNavigate ? onNavigate('dashboard') : navigate('/'))}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            onNavigate ? onNavigate('dashboard') : navigate('/');
          }
        }}
      >
        <span className="al-brand-mark">DES</span>
        <span className="al-brand-name">Beauty</span>
      </div>

      <nav className="al-sidebar-menu">
        <MenuItem 
          label="Dashboard" 
          active={activeMenu === 'dashboard'} 
          onClick={() => onNavigate ? onNavigate('dashboard') : navigate('/admin/dashboard')} 
        />
        <MenuItem 
          label="Customer management" 
          active={activeMenu === 'customers'} 
          onClick={() => onNavigate ? onNavigate('customers') : navigate('/admin/customers')} 
        />
        <MenuItem 
          label="Product management" 
          active={activeMenu === 'products'} 
          onClick={() => onNavigate ? onNavigate('products') : navigate('/admin/products')} 
        />
        <MenuItem 
          label="Order management" 
          active={activeMenu === 'orders'} 
          onClick={() => onNavigate ? onNavigate('orders') : navigate('/admin/orders')} 
        />
        <MenuItem 
          label="Advertisements" 
          active={activeMenu === 'advertisements'} 
          onClick={() => onNavigate ? onNavigate('advertisements') : navigate('/admin/advertisements')} 
        />
      </nav>

      <div className="al-sidebar-bottom">
        <MenuItem 
          label="Log out" 
          onClick={() => {
            // Xóa tất cả dữ liệu localStorage
            localStorage.removeItem("token");
            localStorage.removeItem("role");
            localStorage.removeItem("userId");
            localStorage.removeItem("cartToken");
            // Navigate về trang đăng nhập
            navigate("/signin");
          }} 
        />
      </div>
    </aside>
  );
};

export default AdminSidebar;


