import React from 'react';
import AdminSidebar from '../../components/Layout/AdminSidebar';
import AdminNavbar from '../../components/Layout/AdminNavbar';
import '../../components/Layout/AdminLayout.css';

const StatCard = ({ title, value, trend }) => (
  <div className="al-card al-stat">
    <div>
      <div className="al-title" style={{fontWeight:600}}>{title}</div>
      <div className="al-num">{value}</div>
      {trend && <div className="al-trend">{trend}</div>}
    </div>
    <div className="al-icon-badge">📅</div>
  </div>
);

const PlaceholderChart = ({ title }) => (
  <div className="al-card">
    <div style={{fontWeight:600, marginBottom:12}}>{title}</div>
    <div className="al-chart" />
  </div>
);

const Dashboard = () => {
  return (
    <div className="al-shell">
      <AdminSidebar />
      <div className="al-main">
        <AdminNavbar />
        <div className="al-content">
          <div className="al-grid-wrap">
          <div className="al-grid" style={{marginBottom:16}}>
            <div style={{gridColumn:'span 4'}}><StatCard title="Total Orders" value="32" trend="+25%" /></div>
            <div style={{gridColumn:'span 4'}}><StatCard title="Total Registered Customers" value="500" /></div>
            <div style={{gridColumn:'span 4'}}><StatCard title="Revenue Today" value="5.000.000 ₫" /></div>
          </div>
          <div className="al-grid">
            <div style={{gridColumn:'span 6'}}><PlaceholderChart title="Monthly Revenue Overview" /></div>
            <div style={{gridColumn:'span 6'}}><PlaceholderChart title="Monthly Order Overview" /></div>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;


