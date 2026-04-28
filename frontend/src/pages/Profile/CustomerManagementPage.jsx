import React, { useState } from 'react';
import AdminSidebar from "../../components/Layout/AdminSidebar";
import AdminNavbar from "../../components/Layout/AdminNavbar";
import "../../components/Layout/AdminLayout.css";
import '../../components/Admin/CustomerManagement.css';

const CustomerManagement = () => {
  const [customers] = useState([
    { id: 1, username: 'Tú Minh', email: 'nguyenminhtu@gmail.com', phone: '0905227427', status: 'Active' },
    { id: 2, username: 'Tuấn Đạt', email: 'tuandatdo@gmail.com', phone: '09152174212', status: 'Inactive' },
    { id: 3, username: 'Võ Minh', email: 'vominhnguyen@gmail.com', phone: '09152174212', status: 'Active' },
    { id: 4, username: 'Hữu Tuấn', email: 'huutuannguyen@gmail.com', phone: '09150074814', status: 'Active' }
  ]);

  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');

  const stats = {
    totalCustomer: 82839,
    activeCustomer: 12022,
    newThisMonth: 1223
  };

  const handleEdit = (id) => console.log("Edit:", id);
  const handleDelete = (id) => console.log("Delete:", id);

  return (
    <div className="al-shell">
      {/* Sidebar */}
      <AdminSidebar />

      {/* Main content */}
      <div className="al-main">
        <AdminNavbar />

        <div className="al-content">
          <div className="al-grid-wrap">
            {/* ----- Customer Management Content ----- */}
            <div className="cm-container">

              {/* Stats Cards */}
              <div className="cm-stats">
                <div className="cm-stat-card">
                  <div className="cm-stat-content">
                    <div className="cm-stat-title">Total Customer</div>
                    <div className="cm-stat-value">{stats.totalCustomer.toLocaleString()}</div>
                  </div>
                  <div className="cm-stat-icon pink">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                </div>

                <div className="cm-stat-card">
                  <div className="cm-stat-content">
                    <div className="cm-stat-title">Active Customer</div>
                    <div className="cm-stat-value">{stats.activeCustomer.toLocaleString()}</div>
                  </div>
                  <div className="cm-stat-icon pink">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13M16 3.13C16.8604 3.3503 17.623 3.8507 18.1676 4.55231C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89317 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88M13 7C13 9.20914 11.2091 11 9 11C6.79086 11 5 9.20914 5 7C5 4.79086 6.79086 3 9 3C11.2091 3 13 4.79086 13 7Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                </div>

                <div className="cm-stat-card">
                  <div className="cm-stat-content">
                    <div className="cm-stat-title">New this month</div>
                    <div className="cm-stat-value">{stats.newThisMonth.toLocaleString()}</div>
                  </div>
                  <div className="cm-stat-icon pink">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M16 21V19C16 17.9391 15.5786 16.9217 14.8284 16.1716C14.0783 15.4214 13.0609 15 12 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21M20 8V14M23 11H17M12.5 7C12.5 9.20914 10.7091 11 8.5 11C6.29086 11 4.5 9.20914 4.5 7C4.5 4.79086 6.29086 3 8.5 3C10.7091 3 12.5 4.79086 12.5 7Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                </div>
              </div>

              {/* Table Section */}
              <div className="cm-table-section">
                <div className="cm-table-header">
                  <div className="cm-search">
                    <svg className="cm-search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <path d="M21 21L15 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z" stroke="#999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <input 
                      type="text"
                      placeholder="Search customer here..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="cm-search-input"
                    />
                  </div>

                  <button className="cm-add-btn">
                    <span className="cm-add-icon">+</span>
                    Add customer
                  </button>
                </div>

                <div className="cm-table-wrapper">
                  <table className="cm-table">
                    <thead>
                      <tr>
                        <th>Username</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {customers.map((c) => (
                        <tr key={c.id}>
                          <td>{c.username}</td>
                          <td>{c.email}</td>
                          <td>{c.phone}</td>
                          <td>
                            <span className={`cm-status ${c.status.toLowerCase()}`}>
                              {c.status}
                            </span>
                          </td>
                          <td>
                            <div className="cm-actions">
                              <button className="cm-action-btn" onClick={() => handleEdit(c.id)}>
                                ✏️
                              </button>
                              <button className="cm-action-btn" onClick={() => handleDelete(c.id)}>
                                🗑️
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="cm-table-footer">
                  <div className="cm-showing-text">
                    Showing 1 to 4 of {stats.totalCustomer.toLocaleString()} customers
                  </div>
                  <div className="cm-pagination">
                    <button 
                      className="cm-page-btn"
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </button>

                    <button 
                      className={`cm-page-num ${currentPage === 1 ? "active" : ""}`}
                      onClick={() => setCurrentPage(1)}
                    >
                      1
                    </button>

                    <button 
                      className={`cm-page-num ${currentPage === 2 ? "active" : ""}`}
                      onClick={() => setCurrentPage(2)}
                    >
                      2
                    </button>

                    <button 
                      className={`cm-page-num ${currentPage === 3 ? "active" : ""}`}
                      onClick={() => setCurrentPage(3)}
                    >
                      3
                    </button>

                    <button 
                      className="cm-page-btn"
                      onClick={() => setCurrentPage(currentPage + 1)}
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
    </div>
  );
};

export default CustomerManagement;
