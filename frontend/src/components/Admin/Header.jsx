import React from 'react';

export default function AdminHeader() {
  const username = localStorage.getItem('username') || 'Admin';
  const avatar = '/static/images/avatar.png';

  return (
    <header className="flex items-center justify-between bg-white px-6 py-4 shadow-sm">
      <div className="flex flex-col">
        <h2 className="text-xl font-semibold">Hello {username}</h2>
        <div className="text-sm text-gray-500">
          {new Date().toLocaleString('vi-VN', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
            day: '2-digit',
            month: 'short',
            year: 'numeric'
          }).replace(',', '')}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <input
            className="border rounded-full px-4 py-2 w-72 text-sm focus:ring-0"
            placeholder="Type here..."
          />
        </div>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
        </button>

        <button className="p-2 rounded-full hover:bg-gray-100">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0 1 18.6 14.6V11a6 6 0 1 0-12 0v3.6c0 .538-.214 1.055-.595 1.395L4 17h5"></path></svg>
        </button>

        <div className="flex items-center gap-3">
          <div className="text-sm text-gray-600">{username}</div>
          <img src={avatar} alt="avatar" className="w-9 h-9 rounded-full object-cover" />
        </div>
      </div>
    </header>
  );
}
