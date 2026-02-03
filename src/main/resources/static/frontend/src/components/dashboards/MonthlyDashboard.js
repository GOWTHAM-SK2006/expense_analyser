import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import api from '../../utils/api';
import '../Dashboard.css';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

function MonthlyDashboard() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [data, setData] = useState(null);
  const [budget, setBudget] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
    fetchBudget();
  }, [year, month]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/analytics/monthly?year=${year}&month=${month}`);
      setData(response.data);
    } catch (err) {
      console.error('Failed to load monthly data', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchBudget = async () => {
    try {
      const response = await api.get(`/budgets?year=${year}&month=${month}`);
      setBudget(response.data);
    } catch (err) {
      if (err.response?.status !== 404) {
        console.error('Failed to load budget', err);
      }
      setBudget(null);
    }
  };

  const handleSetBudget = async (e) => {
    e.preventDefault();
    const amount = parseFloat(e.target.amount.value);
    try {
      await api.post('/budgets', { year, month, amount });
      fetchBudget();
      e.target.reset();
    } catch (err) {
      alert('Failed to set budget');
    }
  };

  if (loading) return <div className="container">Loading...</div>;

  const pieData = data?.categoryWiseSplit
    ? Object.entries(data.categoryWiseSplit)
      .map(([category, amount]) => ({
        name: category,
        value: parseFloat(amount),
      }))
      .filter(item => item.value > 0)
    : [];

  return (
    <div className="dashboard-container animate-fade-in">
      <header className="dashboard-header-alt">
        <div className="header-info">
          <h1>Monthly Dashboard</h1>
          <p className="text-muted">Detailed analysis for {new Date(year, month - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
        </div>
        <div className="filters-grid" style={{ display: 'flex', gap: '12px' }}>
          <div className="form-group" style={{ margin: 0 }}>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(parseInt(e.target.value))}
              min="2020"
              max="2100"
            />
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <input
              type="number"
              value={month}
              onChange={(e) => setMonth(parseInt(e.target.value))}
              min="1"
              max="12"
            />
          </div>
        </div>
      </header>

      {data && (
        <div className="dashboard-main-grid">
          <section className="dashboard-section">
            <div className="glass-card kpi-card primary">
              <div className="kpi-icon">🗓️</div>
              <div className="kpi-content">
                <span className="kpi-label">Monthly Total</span>
                <h2 className="kpi-value">₹{data.monthlyTotal}</h2>
              </div>
            </div>

            {data.monthOverMonthChangePercent !== null && (
              <div className={`glass-card ${data.monthOverMonthChangePercent > 0 ? 'critical' : 'success'}`} style={{ padding: '20px' }}>
                <p style={{ margin: 0, fontWeight: 700 }}>
                  {data.monthOverMonthChangePercent > 0 ? '📈' : '📉'}
                  {Math.abs(data.monthOverMonthChangePercent)}% {data.monthOverMonthChangePercent > 0 ? 'increase' : 'decrease'} from last month
                </p>
              </div>
            )}

            <div className="glass-card" style={{ padding: '24px' }}>
              <h3>🏆 Top Categories</h3>
              {data.topThreeCategories && data.topThreeCategories.length > 0 ? (
                <ul className="insights-list-alt" style={{ marginTop: '16px' }}>
                  {data.topThreeCategories.map((item, idx) => (
                    <li key={idx} className="insight-item">
                      <span className="bullet">{idx + 1}</span>
                      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                        <span>{item.category}</span>
                        <strong>₹{item.amount}</strong>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : <p>No categories to display</p>}
            </div>
          </section>

          <section className="dashboard-section">
            {pieData.length > 0 && (
              <div className="glass-card" style={{ padding: '24px' }}>
                <h3>📊 Split by Category</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--glass-border)', borderRadius: '12px' }}
                      formatter={(value) => `₹${value.toFixed(2)}`}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className="glass-card" style={{ padding: '24px' }}>
              <h3>🎯 Set Monthly Budget</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                Current budget: <strong>₹{budget?.amount || 0}</strong>
              </p>
              <form onSubmit={handleSetBudget} style={{ display: 'flex', gap: '12px' }}>
                <div className="form-group" style={{ flex: 1, margin: 0 }}>
                  <input type="number" name="amount" step="0.01" min="0" placeholder="New budget amount..." required />
                </div>
                <button type="submit" className="btn-primary" style={{ padding: '12px 20px' }}>
                  Save
                </button>
              </form>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default MonthlyDashboard;
