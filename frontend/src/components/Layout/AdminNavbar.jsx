import React, { useEffect, useState } from 'react';
import './AdminLayout.css';
import { getInformation } from '../../api/authService.js';

const AdminNavbar = () => {
  const [userName, setUserName] = useState('Admin');
  const [subText, setSubText] = useState('');

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (userId) {
      getInformation(userId)
        .then((info) => {
          const fullName = [
            info.fName || info.fname || info.firstName,
            info.lName || info.lname || info.lastName,
          ]
            .filter(Boolean)
            .join(' ')
            .trim();
          setUserName(fullName || info.username || 'Admin');
        })
        .catch((err) => {
          console.error('Failed to load admin info:', err);
        });
    }

    const updateTime = () => {
      const now = new Date();
      const formatted = now.toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
      setSubText(formatted);
    };

    updateTime();
    const timer = setInterval(updateTime, 60000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="al-navbar">
      <div className="al-nav-left">
        <div className="al-greeting">
          <div className="al-greet-title">Hello {userName}</div>
          {subText && <div className="al-greet-sub">{subText}</div>}
        </div>
      </div>
      <div className="al-nav-center">
        <div className="al-search">
          <img
            src="/image1.png"
            alt="Search"
            className="al-search-icon"
            style={{ width: 16, height: 16 }}
          />
          <input className="al-search-input" placeholder="Search in dashboard..." />
        </div>
      </div>
      <div className="al-nav-right" />
    </header>
  );
};

export default AdminNavbar;
