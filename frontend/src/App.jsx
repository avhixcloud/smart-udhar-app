import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Inventory from './pages/Inventory';
import AddSale from './pages/AddSale';
import Udhar from './pages/Udhar';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

function Layout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      {children}
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
      <Route path="/customers" element={<ProtectedRoute><Layout><Customers /></Layout></ProtectedRoute>} />
      <Route path="/inventory" element={<ProtectedRoute><Layout><Inventory /></Layout></ProtectedRoute>} />
      <Route path="/sales/new" element={<ProtectedRoute><Layout><AddSale /></Layout></ProtectedRoute>} />
      <Route path="/udhar" element={<ProtectedRoute><Layout><Udhar /></Layout></ProtectedRoute>} />
    </Routes>
  );
}
