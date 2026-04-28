import React from 'react';
import { NavLink } from 'react-router-dom';

const NavItem = ({ to, children }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium hover:bg-gray-100 ${isActive ? 'text-pink-600' : 'text-gray-700'}`
    }
  >
    {children}
  </NavLink>
);

export default function AdminSidebar() {
  return (
    <aside className="w-64 bg-white border-r min-h-screen p-6">
      <div className="mb-8">
        <div className="text-2xl font-bold">
          <span className="text-pink-500">DES </span>
          <span className="text-black">Beauty</span>
        </div>
      </div>

      <nav className="flex flex-col gap-2">
        <NavItem to="/admin/dashboard"> 
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-pink-500"><path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z"></path></svg>
          Dashboard
        </NavItem>

        <NavItem to="#"> 
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 7h18"></path><path d="M3 12h18"></path><path d="M3 17h18"></path></svg>
          Customer management
        </NavItem>

        <NavItem to="#"> 
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="3" width="18" height="18"></rect></svg>
          Product management
        </NavItem>

        <NavItem to="#"> 
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 7h18"></path><path d="M3 12h18"></path></svg>
          Order abc
        </NavItem>

        <div className="mt-6">
          <button className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700">Log out</button>
        </div>
      </nav>
    </aside>
  );
}
