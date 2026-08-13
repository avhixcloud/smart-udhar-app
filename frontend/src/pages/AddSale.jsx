import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function AddSale() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [cart, setCart] = useState([]); // [{ productId, quantity }]
  const [amountPaidNow, setAmountPaidNow] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/customers').then((res) => setCustomers(res.data));
    api.get('/products').then((res) => setProducts(res.data));
  }, []);

  const productMap = useMemo(() => Object.fromEntries(products.map((p) => [p._id, p])), [products]);

  const total = useMemo(() => {
    return cart.reduce((sum, line) => {
      const p = productMap[line.productId];
      if (!p) return sum;
      return sum + p.sellingPrice * (Number(line.quantity) || 0);
    }, 0);
  }, [cart, productMap]);

  const addLine = () => setCart([...cart, { productId: '', quantity: 1 }]);
  const updateLine = (idx, field, value) => {
    const copy = [...cart];
    copy[idx][field] = value;
    setCart(copy);
  };
  const removeLine = (idx) => setCart(cart.filter((_, i) => i !== idx));

  const paidNow = Number(amountPaidNow) || 0;
  const udharAmount = Math.max(total - paidNow, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!customerId) return setError('Please select a customer');
    const validLines = cart.filter((l) => l.productId && Number(l.quantity) > 0);
    if (validLines.length === 0) return setError('Add at least one product to the sale');

    setLoading(true);
    try {
      const { data } = await api.post('/sales', {
        customerId,
        items: validLines.map((l) => ({ productId: l.productId, quantity: Number(l.quantity) })),
        amountPaidNow: paidNow,
      });
      setSuccess(
        data.sale.udharAmount > 0
          ? `Sale recorded. ₹${data.sale.udharAmount} added to udhar. New balance: ₹${data.customerBalance}`
          : 'Sale recorded and fully paid.'
      );
      setCart([]);
      setAmountPaidNow('');
      api.get('/products').then((res) => setProducts(res.data)); // refresh stock
      setTimeout(() => navigate('/'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record sale');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="text-xl font-semibold text-gray-800 mb-4">Add Sale</h1>

      <form onSubmit={handleSubmit} className="bg-white border rounded-2xl p-5 space-y-5">
        {error && <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</div>}
        {success && <div className="text-sm text-brand-700 bg-brand-50 border border-brand-100 rounded-lg px-3 py-2">{success}</div>}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
          <select required className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
            <option value="">Select customer</option>
            {customers.map((c) => (
              <option key={c._id} value={c._id}>{c.name} ({c.phone})</option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">Items</label>
            <button type="button" onClick={addLine} className="text-sm text-brand-600 font-medium">+ Add item</button>
          </div>
          <div className="space-y-2">
            {cart.map((line, idx) => {
              const p = productMap[line.productId];
              return (
                <div key={idx} className="flex gap-2 items-center">
                  <select className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" value={line.productId} onChange={(e) => updateLine(idx, 'productId', e.target.value)}>
                    <option value="">Select product</option>
                    {products.map((prod) => (
                      <option key={prod._id} value={prod._id}>{prod.name} (₹{prod.sellingPrice}, stock: {prod.stockQuantity})</option>
                    ))}
                  </select>
                  <input
                    type="number" min="1" placeholder="Qty"
                    className="w-24 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={line.quantity}
                    onChange={(e) => updateLine(idx, 'quantity', e.target.value)}
                  />
                  <span className="w-24 text-sm text-gray-500 text-right">{p ? `₹${(p.sellingPrice * (Number(line.quantity) || 0)).toFixed(2)}` : '-'}</span>
                  <button type="button" onClick={() => removeLine(idx)} className="text-red-500 text-sm">✕</button>
                </div>
              );
            })}
            {cart.length === 0 && <p className="text-sm text-gray-400">No items added yet.</p>}
          </div>
        </div>

        <div className="border-t pt-4 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Total Amount</span>
            <span className="font-semibold text-gray-800">₹{total.toFixed(2)}</span>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount paid now (leave 0 for full udhar)</label>
            <input
              type="number" min="0" max={total} step="0.01"
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              value={amountPaidNow}
              onChange={(e) => setAmountPaidNow(e.target.value)}
            />
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Goes to Udhar</span>
            <span className={`font-semibold ${udharAmount > 0 ? 'text-orange-600' : 'text-gray-400'}`}>₹{udharAmount.toFixed(2)}</span>
          </div>
        </div>

        <button type="submit" disabled={loading} className="w-full bg-brand-500 hover:bg-brand-600 text-white font-medium py-2 rounded-lg transition disabled:opacity-50">
          {loading ? 'Recording sale...' : 'Record Sale'}
        </button>
      </form>
    </div>
  );
}
