import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import api from '../../utils/api';
import '../Dashboard.css';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

function DailyDashboard() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, [date]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/analytics/daily?date=${date}`);
      setData(response.data);
    } catch (err) {
      console.error('Failed to load daily data', err);
    } finally {
      setLoading(false);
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
          <h1>Daily Dashboard</h1>
          <p className="text-muted">Analysis for {new Date(date).toLocaleDateString('en-US', { dateStyle: 'long' })}</p>
        </div>
        <div className="form-group" style={{ margin: 0 }}>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </header>

      {data && (
        <div className="dashboard-main-grid">
          <section className="dashboard-section">
            <div className="glass-card kpi-card primary" style={{ background: 'linear-gradient(135deg, var(--primary), var(--secondary))' }}>
              <div className="kpi-icon">💰</div>
              <div className="kpi-content">
                <span className="kpi-label">Total Expense</span>
                <h2 className="kpi-value">₹{data.totalExpense}</h2>
              </div>
            </div>

            {data.highestExpenseCategory && (
              <div className="glass-card" style={{ padding: '24px' }}>
                <h3>🏆 Highest Spending</h3>
                <p style={{ marginTop: '8px' }}>
                  You spent the most on <strong>{data.highestExpenseCategory}</strong> today.
                </p>
              </div>
            )}
          </section>

          <section className="dashboard-section">
            {pieData.length > 0 ? (
              <div className="glass-card" style={{ padding: '24px' }}>
                <h3>📊 Category Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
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
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="glass-card empty-state" style={{ padding: '40px', textAlign: 'center' }}>
                <p>No expense data available for this date.</p>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default DailyDashboard;
