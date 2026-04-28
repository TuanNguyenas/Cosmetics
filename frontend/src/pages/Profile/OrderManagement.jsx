import React, { useState, useMemo, useEffect } from 'react';
import AdminSidebar from '../../components/Layout/AdminSidebar';
import AdminNavbar from '../../components/Layout/AdminNavbar';
import '../../components/Layout/AdminLayout.css';
import { getAdminOrders, updateOrderStatus } from '../../api/adminService';
import { useToast } from '../../context/ToastContext';

const STAT_CARDS = [
  { title: 'Orders (page)', key: 'total', color: '#ff6b9d' },
  { title: 'Pending', key: 'pending', color: '#f7b731' },
  { title: 'Processing', key: 'processing', color: '#60a5fa' },
  { title: 'Delivered', key: 'delivered', color: '#34d399' },
];

const STATUS_META = {
  PENDING: { label: 'Pending', className: 'al-badge pending' },
  PROCESSING: { label: 'Processing', className: 'al-badge processing' },
  SHIPPED: { label: 'Shipped', className: 'al-badge shipped' },
  DELIVERED: { label: 'Delivered', className: 'al-badge delivered' },
  CANCELLED: { label: 'Cancelled', className: 'al-badge cancelled' },
};

const ORDER_STATUS_OPTIONS = [
  { value: 'PENDING', display: 'Chờ xử lý' },
  { value: 'PROCESSING', display: 'Đang xử lý' },
  { value: 'SHIPPED', display: 'Đang giao' },
  { value: 'DELIVERED', display: 'Đã giao' },
  { value: 'CANCELLED', display: 'Đã hủy' },
];

const ActionButton = ({ label, variant = 'ghost' }) => (
  <button className={`al-btn al-btn-${variant}`}>{label}</button>
);

const FILTERS = [
  { label: 'All', value: 'All' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Processing', value: 'PROCESSING' },
  { label: 'Shipped', value: 'SHIPPED' },
  { label: 'Delivered', value: 'DELIVERED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
});

const OrderManagement = () => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [pagination, setPagination] = useState({
    totalPages: 0,
    totalElements: 0,
    size: 10,
    number: 0,
  });
  const [pendingStatus, setPendingStatus] = useState({});
  const [updatingId, setUpdatingId] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    const fetchOrders = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getAdminOrders({
          page,
          size: pagination.size,
          status: filter !== 'All' ? filter : undefined,
        });
        if (!active) return;
        setOrders(data.content || []);
        setPagination({
          totalPages: data.totalPages,
          totalElements: data.totalElements,
          size: data.size,
          number: data.number,
        });
        setPendingStatus({});
      } catch (err) {
        if (!active) return;
        setError(err?.response?.data?.message || 'Không thể tải danh sách đơn hàng');
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchOrders();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, page]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (!search) return true;
      const keyword = search.toLowerCase();
      return (
        order.orderNumber.toLowerCase().includes(keyword) ||
        (order.customerName || '').toLowerCase().includes(keyword) ||
        (order.customerEmail || '').toLowerCase().includes(keyword)
      );
    });
  }, [orders, search]);

  const statValues = useMemo(() => ({
    total: filteredOrders.length,
    pending: filteredOrders.filter((o) => o.status === 'PENDING').length,
    processing: filteredOrders.filter((o) => o.status === 'PROCESSING').length,
    delivered: filteredOrders.filter((o) => o.status === 'DELIVERED').length,
  }), [filteredOrders]);

  const handleStatusSelect = (orderId, value) => {
    setPendingStatus((prev) => ({ ...prev, [orderId]: value }));
  };

  const handleStatusUpdate = async (order) => {
    const selectedStatus = pendingStatus[order.id] || order.status;
    if (selectedStatus === order.status) return;
    setUpdatingId(order.id);
    try {
      await updateOrderStatus(order.id, selectedStatus);
      setOrders((prev) =>
        prev.map((item) =>
          item.id === order.id
            ? { ...item, status: selectedStatus, statusDisplayName: ORDER_STATUS_OPTIONS.find((opt) => opt.value === selectedStatus)?.display || selectedStatus }
            : item
        )
      );
      setPendingStatus((prev) => ({ ...prev, [order.id]: undefined }));
      showToast('Cập nhật trạng thái đơn hàng thành công!', 'success');
    } catch (err) {
      showToast(err?.response?.data?.message || 'Cập nhật trạng thái đơn hàng thất bại', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleFilterChange = (value) => {
    setFilter(value);
    setPage(0);
  };

  const handlePageChange = (directionOrPage) => {
    if (typeof directionOrPage === 'number') {
      setPage(directionOrPage);
    } else if (directionOrPage === 'next' && page < pagination.totalPages - 1) {
      setPage((prev) => prev + 1);
    } else if (directionOrPage === 'prev' && page > 0) {
      setPage((prev) => prev - 1);
    }
  };

  return (
    <div className="al-shell">
      <AdminSidebar />
      <div className="al-main">
        <AdminNavbar />
        <div className="al-content">
          <div className="al-grid-wrap">
            <div className="al-grid" style={{ marginBottom: 16 }}>
              {STAT_CARDS.map((card) => (
                <div key={card.key} style={{ gridColumn: 'span 3' }}>
                  <div className="al-card al-stat">
                    <div>
                      <div className="al-title" style={{ fontWeight: 600 }}>{card.title}</div>
                      <div className="al-num" style={{ color: card.color }}>{statValues[card.key]}</div>
                    </div>
                    <div className="al-icon-badge" style={{ background: card.color }}>📦</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="al-card al-order-panel">
              <div className="al-orders-header">
                <div>
                  <div className="al-title" style={{ fontWeight: 700 }}>Orders overview</div>
                  <div className="al-subtext">
                    Showing {filteredOrders.length} of {pagination.totalElements} orders
                  </div>
                </div>
                <div className="al-orders-actions">
                  <div className="al-search al-search-sm">
                    <span role="img" aria-label="search">🔍</span>
                    <input
                      className="al-search-input"
                      placeholder="Search order or customer..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                  <ActionButton label="Export CSV" />
                  <ActionButton label="+ Create order" variant="primary" />
                </div>
              </div>

              <div className="al-filter-row">
                {FILTERS.map((item) => (
                  <button
                    key={item.value}
                    className={`al-pill ${filter === item.value ? 'active' : ''}`}
                    onClick={() => handleFilterChange(item.value)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="al-table-wrapper">
                <table className="al-table">
                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Customer</th>
                      <th>Date</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading && (
                      <tr>
                        <td colSpan={7}>Đang tải...</td>
                      </tr>
                    )}
                    {!loading && error && (
                      <tr>
                        <td colSpan={7} style={{ color: '#dc2626' }}>{error}</td>
                      </tr>
                    )}
                    {!loading && !error && filteredOrders.length === 0 && (
                      <tr>
                        <td colSpan={7}>Không có đơn hàng nào</td>
                      </tr>
                    )}
                    {!loading && !error && filteredOrders.map((order) => (
                      <tr key={order.id}>
                        <td>
                          <div className="al-order-id">{order.orderNumber}</div>
                          <div className="al-subtext">#{order.id}</div>
                        </td>
                        <td>
                          <div className="al-order-customer">{order.customerName || 'Khách lẻ'}</div>
                          <div className="al-subtext">{order.customerEmail || order.customerPhone}</div>
                        </td>
                        <td>{new Date(order.createdAt).toLocaleDateString('vi-VN')}</td>
                        <td>{order.items?.length || 0} items</td>
                        <td className="al-order-amount">
                          {currencyFormatter.format(order.finalAmount || 0)}
                        </td>
                        <td>
                          <div className="al-status-editor">
                            <select
                              className="al-status-select"
                              value={pendingStatus[order.id] || order.status}
                              onChange={(e) => handleStatusSelect(order.id, e.target.value)}
                            >
                              {ORDER_STATUS_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                  {option.display}
                                </option>
                              ))}
                            </select>
                            <span className={STATUS_META[order.status]?.className || 'al-badge'}>
                              {order.statusDisplayName || order.status}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="al-table-actions">
                            <button
                              className="al-btn al-btn-primary"
                              disabled={
                                updatingId === order.id ||
                                (pendingStatus[order.id] || order.status) === order.status
                              }
                              onClick={() => handleStatusUpdate(order)}
                            >
                              {updatingId === order.id ? 'Saving...' : 'Update'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="al-table-footer">
                <span>
                  Page {pagination.number + 1} / {Math.max(pagination.totalPages, 1)}
                </span>
                <div className="al-pagination">
                  <button
                    className="al-pill"
                    disabled={page === 0}
                    onClick={() => handlePageChange('prev')}
                  >
                    Previous
                  </button>
                  <button className="al-pill active">{page + 1}</button>
                  <button
                    className="al-pill"
                    disabled={page >= pagination.totalPages - 1}
                    onClick={() => handlePageChange('next')}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderManagement;

