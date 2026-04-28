import React, { useEffect, useState } from 'react';
import { getAdminDashboard } from '../../api/adminService';
import AdminSidebar from '../../components/Layout/AdminSidebar.jsx';
import AdminNavbar from '../../components/Layout/AdminNavbar.jsx';
import '../../components/Layout/AdminLayout.css';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import BarChart from '../../components/Charts/BarChart.jsx';
import LineChart from '../../components/Charts/LineChart.jsx';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await getAdminDashboard();
        setData(res);
      } catch (err) {
        console.error('Error loading admin dashboard:', err);
        setError(err?.response?.data?.message || err?.message || 'Không thể tải dữ liệu dashboard');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="al-shell">
        <AdminSidebar />
        <div className="al-main">
          <AdminNavbar />
          <div className="al-content">
            <div className="al-grid-wrap" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="al-shell">
        <AdminSidebar />
        <div className="al-main">
          <AdminNavbar />
          <div className="al-content">
            <div className="al-grid-wrap">
              <div className="al-card" style={{ padding: '40px', textAlign: 'center' }}>
                <h2 className="al-title" style={{ color: '#dc2626', marginBottom: '12px' }}>Lỗi khi tải dữ liệu</h2>
                <p className="al-subtext" style={{ color: '#666', marginBottom: '20px' }}>{error}</p>
                <button 
                  onClick={() => window.location.reload()} 
                  className="al-btn al-btn-primary"
                  style={{ padding: '10px 20px' }}
                >
                  Thử lại
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="al-shell">
        <AdminSidebar />
        <div className="al-main">
          <AdminNavbar />
          <div className="al-content">
            <div className="al-grid-wrap">
              <div className="al-card" style={{ padding: '40px', textAlign: 'center' }}>
                <h2 className="al-title" style={{ color: '#666', marginBottom: '12px' }}>Không có dữ liệu</h2>
                <p className="al-subtext" style={{ color: '#888' }}>Dashboard không có dữ liệu để hiển thị</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const months = Array.from({ length: 12 }, (_, i) => new Date(0, i).toLocaleString('default', { month: 'short' }));

  // Kiểm tra dữ liệu có hợp lệ không
  const hasRevenueData = data.monthlyRevenue && Array.isArray(data.monthlyRevenue) && data.monthlyRevenue.length > 0;
  const hasOrdersData = data.monthlyOrders && Array.isArray(data.monthlyOrders) && data.monthlyOrders.length > 0;

  const revenueData = hasRevenueData ? {
    labels: months,
    datasets: [
      {
        label: 'Revenue',
        data: data.monthlyRevenue.map(v => Number(v || 0)),
        backgroundColor: '#FF6289',
      },
    ],
  } : null;

  const ordersData = hasOrdersData ? {
    labels: months,
    datasets: [
      {
        label: 'Orders',
        data: data.monthlyOrders.map(v => Number(v || 0)),
        fill: true,
        backgroundColor: 'rgba(245, 159, 184, 0.25)',
        borderColor: 'rgba(245, 159, 184, 1)',
        tension: 0.3,
      },
    ],
  } : null;

  return (
    <div className="al-shell">
      <AdminSidebar />
      <div className="al-main">
        <AdminNavbar />
        <div className="al-content">
          <div className="al-grid-wrap">
            <div className="al-grid" style={{ marginBottom: 16 }}>
              <div style={{ gridColumn: 'span 4' }}>
                <div className="al-card al-stat">
                  <div>
                    <div className="al-title" style={{ fontWeight: 600 }}>Total Orders</div>
                    <div className="al-num" style={{ color: '#ff6b9d' }}>{data.totalOrders}</div>
                  </div>
                  <div className="al-icon-badge" style={{ background: '#ff6b9d' }}>📦</div>
                </div>
              </div>
              <div style={{ gridColumn: 'span 4' }}>
                <div className="al-card al-stat">
                  <div>
                    <div className="al-title" style={{ fontWeight: 600 }}>Total Customers</div>
                    <div className="al-num" style={{ color: '#60a5fa' }}>{data.totalCustomers}</div>
                  </div>
                  <div className="al-icon-badge" style={{ background: '#60a5fa' }}>👥</div>
                </div>
              </div>
              <div style={{ gridColumn: 'span 4' }}>
                <div className="al-card al-stat">
                  <div>
                    <div className="al-title" style={{ fontWeight: 600 }}>Revenue Today</div>
                    <div className="al-num" style={{ color: '#34d399' }}>${data.revenueToday}</div>
                  </div>
                  <div className="al-icon-badge" style={{ background: '#34d399' }}>💰</div>
                </div>
              </div>
            </div>

            {/* Chỉ hiển thị biểu đồ nếu có dữ liệu */}
            {(hasRevenueData || hasOrdersData) && (
              <div className="al-grid" style={{ marginBottom: 16 }}>
                {hasRevenueData && (
                  <div style={{ gridColumn: 'span 6' }}>
                    <div className="al-card">
                      <h2 className="al-title" style={{ fontWeight: 700, marginBottom: 16 }}>Monthly Revenue Overview</h2>
                      <div style={{ height: '300px', position: 'relative' }}>
                        <BarChart 
                          data={revenueData} 
                          options={{ 
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: { 
                              legend: { display: false } 
                            },
                            scales: {
                              y: {
                                beginAtZero: true
                              }
                            }
                          }} 
                        />
                      </div>
                    </div>
                  </div>
                )}
                {hasOrdersData && (
                  <div style={{ gridColumn: hasRevenueData ? 'span 6' : 'span 12' }}>
                    <div className="al-card">
                      <h2 className="al-title" style={{ fontWeight: 700, marginBottom: 16 }}>Monthly Order Overview</h2>
                      <div style={{ height: '300px', position: 'relative' }}>
                        <LineChart 
                          data={ordersData} 
                          options={{ 
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: { 
                              legend: { display: false } 
                            },
                            scales: {
                              y: {
                                beginAtZero: true
                              }
                            }
                          }} 
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
            
            {/* Hiển thị thông báo nếu không có dữ liệu biểu đồ */}
            {!hasRevenueData && !hasOrdersData && (
              <div className="al-card" style={{ padding: '40px', textAlign: 'center' }}>
                <p className="al-subtext" style={{ color: '#888' }}>Không có dữ liệu biểu đồ để hiển thị</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
