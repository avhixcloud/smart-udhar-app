import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

function StatCard({ label, value, sub, accent }) {
  return (
    <div className="bg-white rounded-2xl border p-5">
      <p className="text-sm text-gray-500">{label}</p>
      <p className={`text-2xl font-semibold mt-1 ${accent || 'text-gray-800'}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard').then((res) => setData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-6 text-gray-500">Loading dashboard...</div>;
  if (!data) return <div className="p-6 text-gray-500">Could not load dashboard.</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <h1 className="text-xl font-semibold text-gray-800 mb-4">Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Today's Sales" value={`₹${data.todaySalesTotal.toLocaleString('en-IN')}`} sub={`${data.todaySalesCount} sale(s)`} />
        <StatCard label="Collected Today" value={`₹${data.todayCollectionTotal.toLocaleString('en-IN')}`} accent="text-brand-600" />
        <StatCard label="Total Udhar Outstanding" value={`₹${data.totalOutstandingUdhar.toLocaleString('en-IN')}`} accent="text-orange-600" />
        <StatCard label="Low Stock Items" value={data.lowStockCount} accent={data.lowStockCount > 0 ? 'text-red-600' : 'text-gray-800'} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Link to="/sales/new" className="bg-brand-500 hover:bg-brand-600 text-white rounded-xl p-4 text-center font-medium transition">+ Add Sale</Link>
        <Link to="/customers" className="bg-white border rounded-xl p-4 text-center font-medium text-gray-700 hover:bg-gray-50 transition">Manage Customers</Link>
        <Link to="/udhar" className="bg-white border rounded-xl p-4 text-center font-medium text-gray-700 hover:bg-gray-50 transition">View Udhar Ledger</Link>
      </div>

      {data.lowStockProducts.length > 0 && (
        <div className="bg-white rounded-2xl border p-5">
          <h2 className="font-semibold text-gray-800 mb-3">Low Stock Alerts</h2>
          <ul className="divide-y">
            {data.lowStockProducts.map((p) => (
              <li key={p._id} className="py-2 flex justify-between text-sm">
                <span className="text-gray-700">{p.name}</span>
                <span className="text-red-600 font-medium">{p.stockQuantity} {p.unit} left</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
