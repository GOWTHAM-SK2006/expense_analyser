import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import '../ExpenseHistory.css';

const CATEGORIES = ['FOOD', 'TRAVEL', 'SHOPPING', 'BILLS', 'ENTERTAINMENT', 'OTHERS'];
const PAYMENT_MODES = ['CASH', 'UPI', 'CARD'];

function ExpenseHistory() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    category: '',
    paymentMode: '',
    search: '',
  });

  useEffect(() => {
    fetchExpenses();
  }, [page, filters]);

  const fetchExpenses = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        size: 10,
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, v]) => v !== '')
        ),
      };
      const response = await api.get('/expenses', { params });
      setExpenses(response.data.content);
      setTotalPages(response.data.totalPages);
    } catch (err) {
      console.error('Failed to load expenses', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
    setPage(0);
  };

  const handleExport = () => {
    const params = new URLSearchParams(
      Object.fromEntries(
        Object.entries(filters).filter(([_, v]) => v !== '')
      )
    );
    window.open(`http://localhost:8080/api/export/csv?${params.toString()}`, '_blank');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await api.delete(`/expenses/${id}`);
      fetchExpenses();
    } catch (err) {
      alert('Failed to delete expense');
    }
  };

  return (
    <div className="dashboard-container animate-fade-in">
      <header className="dashboard-header-alt">
        <div className="header-info">
          <h1>Transaction History</h1>
          <p className="text-muted">Review and manage all your past expenses</p>
        </div>
        <button onClick={handleExport} className="btn-primary">
          📥 Export CSV
        </button>
      </header>

      <div className="glass-card" style={{ padding: '24px' }}>
        <h3 style={{ marginBottom: '20px' }}>🔍 Advanced Filters</h3>
        <div className="filters-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
          <div className="form-group">
            <label>Start Date</label>
            <input type="date" value={filters.startDate} onChange={(e) => handleFilterChange('startDate', e.target.value)} />
          </div>
          <div className="form-group">
            <label>End Date</label>
            <input type="date" value={filters.endDate} onChange={(e) => handleFilterChange('endDate', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Category</label>
            <select value={filters.category} onChange={(e) => handleFilterChange('category', e.target.value)}>
              <option value="">All Categories</option>
              {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Payment Mode</label>
            <select value={filters.paymentMode} onChange={(e) => handleFilterChange('paymentMode', e.target.value)}>
              <option value="">All Modes</option>
              {PAYMENT_MODES.map(mode => <option key={mode} value={mode}>{mode}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="glass-card animate-slide-up" style={{ padding: '0', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center' }}>
            <div className="loader" style={{ margin: '0 auto' }}></div>
            <p style={{ marginTop: '16px' }}>Fetching records...</p>
          </div>
        ) : expenses.length === 0 ? (
          <div style={{ padding: '60px', textAlign: 'center' }}>
            <p className="text-muted" style={{ fontSize: '1.2rem' }}>No transactions found matching your criteria.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="expense-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead style={{ background: 'rgba(var(--primary-h), var(--primary-s), var(--primary-l), 0.05)' }}>
                <tr>
                  <th style={{ padding: '16px 24px', textAlign: 'left' }}>Date</th>
                  <th style={{ padding: '16px 24px', textAlign: 'left' }}>Amount</th>
                  <th style={{ padding: '16px 24px', textAlign: 'left' }}>Category</th>
                  <th style={{ padding: '16px 24px', textAlign: 'left' }}>Mode</th>
                  <th style={{ padding: '16px 24px', textAlign: 'left' }}>Description</th>
                  <th style={{ padding: '16px 24px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((exp, idx) => (
                  <tr key={exp.id} style={{ borderBottom: '1px solid var(--border-color)', background: idx % 2 === 0 ? 'transparent' : 'rgba(0,0,0,0.01)' }}>
                    <td style={{ padding: '16px 24px' }}>{new Date(exp.expenseDate).toLocaleDateString()}</td>
                    <td style={{ padding: '16px 24px', fontWeight: 700, color: 'var(--primary)' }}>₹{exp.amount}</td>
                    <td style={{ padding: '16px 24px' }}><span className="status-pill" style={{ background: 'var(--gray-100)', color: 'var(--gray-700)' }}>{exp.category}</span></td>
                    <td style={{ padding: '16px 24px' }}>{exp.paymentMode}</td>
                    <td style={{ padding: '16px 24px', color: 'var(--text-muted)' }}>{exp.description || '-'}</td>
                    <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                      <Link to={`/edit-expense/${exp.id}`} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.85rem', marginRight: '8px' }}>Edit</Link>
                      <button onClick={() => handleDelete(exp.id)} className="logout-btn" style={{ display: 'inline-flex', width: 'auto', padding: '6px 12px', fontSize: '0.85rem' }}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="pagination" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '20px', marginTop: '12px' }}>
          <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} className="btn-secondary">
            Previous
          </button>
          <span style={{ fontWeight: 600 }}>Page {page + 1} of {totalPages}</span>
          <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1} className="btn-secondary">
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default ExpenseHistory;
