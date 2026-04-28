import React, { useState, useEffect, useRef } from 'react';
import AdminSidebar from '../../components/Layout/AdminSidebar';
import AdminNavbar from '../../components/Layout/AdminNavbar';
import '../../components/Layout/AdminLayout.css';
import { getAllUsers, updateUserStatus } from '../../api/adminService';
import { useToast } from '../../context/ToastContext';

const STATUS_OPTIONS = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
  { value: 'BANNED', label: 'Banned' },
];

const StatusDropdown = ({ value, options, disabled, onChange }) => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentLabel = options.find((opt) => opt.value === value)?.label || value;

  return (
    <div className={`status-dropdown ${disabled ? 'disabled' : ''}`} ref={dropdownRef}>
      <button
        type="button"
        className="status-dropdown__trigger"
        onClick={() => !disabled && setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
      >
        <span>{currentLabel}</span>
        <span className="status-dropdown__chevron">▾</span>
      </button>
      {open && (
        <ul className="status-dropdown__menu" role="listbox">
          {options.map((opt) => (
            <li key={opt.value}>
              <button
                type="button"
                className={`status-dropdown__option ${opt.value === value ? 'active' : ''}`}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
              >
                {opt.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const CustomerManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [pagination, setPagination] = useState({
    totalElements: 0,
    totalPages: 0,
    size: 10,
    number: 0,
  });
  const [updatingId, setUpdatingId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAllUsers(page, pagination.size, search);
      setUsers(response.content || []);
      setPagination({
        totalElements: response.totalElements || 0,
        totalPages: response.totalPages || 0,
        size: response.size || 10,
        number: response.number || 0,
      });
    } catch (err) {
      console.error('Error loading users:', err);
      setError(err?.response?.data?.message || 'Không thể tải danh sách người dùng');
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < pagination.totalPages) {
      setPage(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleStatusChange = async (user, newStatus) => {
    // Không cho phép chỉnh trạng thái ADMIN để an toàn
    if (user.role === 'ADMIN') {
      showToast('Không thể thay đổi trạng thái tài khoản ADMIN', 'error');
      return;
    }
    if (!newStatus || newStatus === user.status) return;

    setUpdatingId(user.id);
    try {
      const updated = await updateUserStatus(user.id, newStatus);
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, status: updated.status } : u)),
      );
      // Đóng dropdown sau khi cập nhật thành công
      setEditingId(null);
      showToast('Cập nhật trạng thái người dùng thành công', 'success');
    } catch (err) {
      console.error('Error updating user status:', err);
      showToast(err?.response?.data?.message || 'Cập nhật trạng thái người dùng thất bại', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="al-shell">
      <AdminSidebar />
      <div className="al-main">
        <AdminNavbar />
        <div className="al-content">
          <div className="al-grid-wrap">
            <div className="al-card al-order-panel">
              <div className="al-orders-header">
                <div>
                  <div className="al-title" style={{ fontWeight: 700 }}>Customer Management</div>
                  <div className="al-subtext">
                    Showing {users.length} of {pagination.totalElements} customers
                  </div>
                </div>
                <div className="al-orders-actions">
                  <div className="al-search al-search-sm">
                    <img
                      src="/image1.png"
                      alt="Search"
                      style={{ width: 16, height: 16 }}
                    />
                    <input
                      className="al-search-input"
                        placeholder="Search by username..."
                        value={search}
                        onChange={(e) => {
                          setSearch(e.target.value);
                          setPage(0);
                        }}
                    />
                  </div>
                </div>
              </div>

              <div className="al-table-wrapper">
                <table className="al-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Username</th>
                      <th>Full Name</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading && (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: '20px' }}>
                          Đang tải...
                        </td>
                      </tr>
                    )}
                    {!loading && error && (
                      <tr>
                        <td colSpan={5} style={{ color: '#dc2626', textAlign: 'center', padding: '20px' }}>
                          {error}
                        </td>
                      </tr>
                    )}
                    {!loading && !error && users.length === 0 && (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: '20px' }}>
                          Không có người dùng nào
                        </td>
                      </tr>
                    )}
                    {!loading &&
                      !error &&
                      users.map((user) => (
                        <tr key={user.id}>
                          <td>
                            <div className="al-order-id">#{user.id}</div>
                          </td>
                          <td>
                            <div className="al-order-customer">{user.username || 'N/A'}</div>
                          </td>
                          <td>
                            <div className="al-order-customer">
                              {[
                                user.fName || user.fname,
                                user.lName || user.lname,
                              ]
                                .filter(Boolean)
                                .join(' ') || 'N/A'}
                            </div>
                          </td>
                          <td>
                            <span
                              className={`al-badge ${
                                user.role === 'ADMIN' ? 'delivered' : 'pending'
                              }`}
                            >
                              {user.role || 'USER'}
                            </span>
                          </td>
                          <td>
                            {editingId === user.id ? (
                              <StatusDropdown
                                value={user.status || 'ACTIVE'}
                                options={STATUS_OPTIONS}
                                disabled={updatingId === user.id}
                                onChange={(newStatus) => handleStatusChange(user, newStatus)}
                              />
                            ) : (
                              <span className="al-badge">{user.status || 'ACTIVE'}</span>
                            )}
                          </td>
                          <td>
                            <button
                              className="al-icon-btn"
                              title="Edit status"
                              disabled={user.role === 'ADMIN'}
                              onClick={() =>
                                setEditingId((prev) => (prev === user.id ? null : user.id))
                              }
                              style={{ fontSize: '18px', padding: '4px 8px' }}
                            >
                              <img
                                src="/image.png"
                                alt="Edit"
                                style={{ width: 18, height: 18, objectFit: 'contain' }}
                              />
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
              
              {pagination.totalPages > 1 && (
                <div className="al-table-footer">
                  <span>
                    Page {pagination.number + 1} / {Math.max(pagination.totalPages, 1)}
                  </span>
                  <div className="al-pagination">
                    <button
                      className="al-pill"
                      disabled={page === 0}
                      onClick={() => handlePageChange(page - 1)}
                    >
                      Previous
                    </button>
                    <button className="al-pill active">{page + 1}</button>
                    <button
                      className="al-pill"
                      disabled={page >= pagination.totalPages - 1}
                      onClick={() => handlePageChange(page + 1)}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerManagement;

