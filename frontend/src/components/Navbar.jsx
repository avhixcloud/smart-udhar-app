import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const linkClass = ({ isActive }) =>
  `px-3 py-2 rounded-lg text-sm font-medium transition ${
    isActive ? 'bg-brand-500 text-white' : 'text-gray-600 hover:bg-brand-50 hover:text-brand-700'
  }`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-white border-b sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand-500 text-white flex items-center justify-center font-bold">S</div>
          <span className="font-semibold text-gray-800">{user?.shopName || 'Smart Udhar'}</span>
        </div>
        <nav className="hidden md:flex items-center gap-1">
          <NavLink to="/" end className={linkClass}>Dashboard</NavLink>
          <NavLink to="/customers" className={linkClass}>Customers</NavLink>
          <NavLink to="/inventory" className={linkClass}>Inventory</NavLink>
          <NavLink to="/sales/new" className={linkClass}>Add Sale</NavLink>
          <NavLink to="/udhar" className={linkClass}>Udhar</NavLink>
        </nav>
        <button
          onClick={handleLogout}
          className="text-sm font-medium text-gray-500 hover:text-red-600 transition"
        >
          Logout
        </button>
      </div>
      <nav className="md:hidden flex overflow-x-auto gap-1 px-4 pb-2">
        <NavLink to="/" end className={linkClass}>Dashboard</NavLink>
        <NavLink to="/customers" className={linkClass}>Customers</NavLink>
        <NavLink to="/inventory" className={linkClass}>Inventory</NavLink>
        <NavLink to="/sales/new" className={linkClass}>Add Sale</NavLink>
        <NavLink to="/udhar" className={linkClass}>Udhar</NavLink>
      </nav>
    </header>
  );
}
