import React, { useEffect, useState } from 'react';
import api from '../api/axios';

export default function Udhar() {
  const [outstanding, setOutstanding] = useState({ totalOutstanding: 0, customers: [] });
  const [selected, setSelected] = useState(null); // customer being paid
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('cash');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [ledger, setLedger] = useState(null); // transactions for a viewed customer
  const [ledgerCustomer, setLedgerCustomer] = useState(null);

  const load = () => api.get('/udhar/outstanding').then((res) => setOutstanding(res.data));

  useEffect(() => { load(); }, []);

  const openPaymentForm = (customer) => {
    setSelected(customer);
    setAmount('');
    setError('');
    setSuccess('');
  };

  const handlePay = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/payments', {
        customerId: selected._id,
        amount: Number(amount),
        method,
      });
      setSuccess(`Payment recorded. New balance: ₹${data.customerBalance}`);
      setSelected(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record payment');
    }
  };

  const viewLedger = async (customer) => {
    setLedgerCustomer(customer);
    const { data } = await api.get(`/udhar/customer/${customer._id}`);
    setLedger(data);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <h1 className="text-xl font-semibold text-gray-800 mb-1">Udhar Management</h1>
      <p className="text-sm text-gray-500 mb-4">Total outstanding across all customers: <span className="font-semibold text-orange-600">₹{outstanding.totalOutstanding.toLocaleString('en-IN')}</span></p>

      {success && !selected && <div className="text-sm text-brand-700 bg-brand-50 border border-brand-100 rounded-lg px-3 py-2 mb-4">{success}</div>}

      <div className="bg-white border rounded-2xl overflow-hidden mb-6">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-left">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3 text-right">Outstanding</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {outstanding.customers.map((c) => (
              <tr key={c._id}>
                <td className="px-4 py-3 font-medium text-gray-800">{c.name}</td>
                <td className="px-4 py-3 text-gray-600">{c.phone}</td>
                <td className="px-4 py-3 text-right font-medium text-orange-600">₹{c.outstandingBalance.toLocaleString('en-IN')}</td>
                <td className="px-4 py-3 text-right space-x-3">
                  <button onClick={() => viewLedger(c)} className="text-gray-500 text-sm hover:text-gray-800">Ledger</button>
                  <button onClick={() => openPaymentForm(c)} className="text-brand-600 text-sm font-medium">Record Payment</button>
                </td>
              </tr>
            ))}
            {outstanding.customers.length === 0 && (
              <tr><td colSpan={4} className="px-4 py-6 text-center text-gray-400">No outstanding udhar. All settled!</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4 z-20">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h2 className="font-semibold text-gray-800 mb-1">Record Payment</h2>
            <p className="text-sm text-gray-500 mb-4">{selected.name} owes ₹{selected.outstandingBalance.toLocaleString('en-IN')}</p>
            {error && <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2 mb-3">{error}</div>}
            <form onSubmit={handlePay} className="space-y-3">
              <input
                type="number" min="0.01" max={selected.outstandingBalance} step="0.01" required
                placeholder="Amount received"
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              <select className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" value={method} onChange={(e) => setMethod(e.target.value)}>
                <option value="cash">Cash</option>
                <option value="upi">UPI</option>
                <option value="card">Card</option>
                <option value="other">Other</option>
              </select>
              <div className="flex gap-2">
                <button type="button" onClick={() => setSelected(null)} className="flex-1 border rounded-lg py-2 text-sm font-medium text-gray-600">Cancel</button>
                <button type="submit" className="flex-1 bg-brand-500 hover:bg-brand-600 text-white rounded-lg py-2 text-sm font-medium">Save Payment</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {ledgerCustomer && (
        <div className="bg-white border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-800">Ledger — {ledgerCustomer.name}</h2>
            <button onClick={() => { setLedgerCustomer(null); setLedger(null); }} className="text-sm text-gray-500">Close</button>
          </div>
          <ul className="divide-y text-sm">
            {ledger && ledger.map((t) => (
              <li key={t._id} className="py-2 flex justify-between">
                <div>
                  <span className={t.type === 'sale' ? 'text-orange-600' : 'text-brand-700'}>{t.type === 'sale' ? 'Udhar (sale)' : 'Payment received'}</span>
                  <p className="text-xs text-gray-400">{new Date(t.createdAt).toLocaleString('en-IN')}</p>
                </div>
                <div className="text-right">
                  <span className={t.type === 'sale' ? 'text-orange-600 font-medium' : 'text-brand-700 font-medium'}>
                    {t.type === 'sale' ? '+' : '-'}₹{t.amount}
                  </span>
                  <p className="text-xs text-gray-400">Balance: ₹{t.balanceAfter}</p>
                </div>
              </li>
            ))}
            {ledger && ledger.length === 0 && <li className="py-4 text-center text-gray-400">No transactions yet.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
