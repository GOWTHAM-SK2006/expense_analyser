import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../utils/api';
import '../ExpenseForm.css';

const CATEGORIES = ['FOOD', 'TRAVEL', 'SHOPPING', 'BILLS', 'ENTERTAINMENT', 'OTHERS'];
const PAYMENT_MODES = ['CASH', 'UPI', 'CARD'];

function ExpenseForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    expenseDate: new Date().toISOString().split('T')[0],
    amount: '',
    category: 'FOOD',
    paymentMode: 'CASH',
    description: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      api.get(`/expenses/${id}`)
        .then(res => {
          const e = res.data;
          setFormData({
            expenseDate: e.expenseDate,
            amount: e.amount,
            category: e.category,
            paymentMode: e.paymentMode,
            description: e.description || '',
          });
        })
        .catch(err => setError('Failed to load expense'));
    }
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        ...formData,
        amount: parseFloat(formData.amount),
      };
      if (isEdit) {
        await api.put(`/expenses/${id}`, payload);
      } else {
        await api.post('/expenses', payload);
      }
      navigate('/history');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save expense');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container animate-fade-in">
      <header className="dashboard-header-alt">
        <div className="header-info">
          <h1>{isEdit ? 'Edit Transaction' : 'New Transaction'}</h1>
          <p className="text-muted">{isEdit ? 'Update your expense details' : 'Record a new spending activity'}</p>
        </div>
      </header>

      <div className="dashboard-main-grid" style={{ gridTemplateColumns: 'minmax(0, 1fr) 300px' }}>
        <section className="dashboard-section">
          <div className="glass-card" style={{ padding: '32px' }}>
            {error && <div className="alert alert-danger">{error}</div>}
            <form onSubmit={handleSubmit} className="expense-form-alt">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div className="form-group">
                  <label>Date</label>
                  <input
                    type="date"
                    value={formData.expenseDate}
                    onChange={(e) => setFormData({ ...formData, expenseDate: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Amount (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    required
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    required
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Payment Mode</label>
                  <select
                    value={formData.paymentMode}
                    onChange={(e) => setFormData({ ...formData, paymentMode: e.target.value })}
                    required
                  >
                    {PAYMENT_MODES.map(mode => (
                      <option key={mode} value={mode}>{mode}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Description (Optional)</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="What was this for?..."
                  rows="3"
                />
              </div>

              <div className="form-actions" style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                <button type="submit" className="btn-primary" disabled={loading} style={{ flex: 1 }}>
                  {loading ? 'Saving...' : isEdit ? 'Update Expense' : 'Create Expense'}
                </button>
                <button type="button" className="btn-secondary" onClick={() => navigate('/history')}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </section>

        <section className="dashboard-section">
          <div className="glass-card" style={{ padding: '24px' }}>
            <h3>💡 Quick Tips</h3>
            <ul className="insights-list-alt" style={{ marginTop: '16px' }}>
              <li className="insight-item">
                <p>Categorizing helps AI give better insights.</p>
              </li>
              <li className="insight-item">
                <p>Tracking payment modes helps analyze wallet trends.</p>
              </li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}

export default ExpenseForm;
