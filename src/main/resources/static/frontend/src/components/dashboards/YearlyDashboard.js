import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import api from '../../utils/api';
import '../Dashboard.css';

function YearlyDashboard() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, [year]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/analytics/yearly?year=${year}`);
      setData(response.data);
    } catch (err) {
      console.error('Failed to load yearly data', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="container">Loading...</div>;

  return (
    <div className="dashboard-container animate-fade-in">
      <header className="dashboard-header-alt">
        <div className="header-info">
          <h1>Yearly Dashboard</h1>
          <p className="text-muted">Annual report for the year {year}</p>
        </div>
        <div className="form-group" style={{ margin: 0 }}>
          <input
            type="number"
            value={year}
            onChange={(e) => setYear(parseInt(e.target.value))}
            min="2020"
            max="2100"
          />
        </div>
      </header>

      {data && (
        <div className="dashboard-main-grid">
          <section className="dashboard-section">
            <div className="glass-card kpi-card primary">
              <div className="kpi-icon">📈</div>
              <div className="kpi-content">
                <span className="kpi-label">Yearly Total</span>
                <h2 className="kpi-value">₹{data.yearlyTotal}</h2>
              </div>
            </div>

            {data.highestSpendingMonth && (
              <div className="glass-card" style={{ padding: '24px' }}>
                <h3>🏆 Peak Spending</h3>
                <p style={{ marginTop: '8px' }}>
                  Your highest spending month was <strong>{data.highestSpendingMonth}</strong> with <strong>₹{data.highestSpendingMonthAmount}</strong>.
                </p>
              </div>
            )}
          </section>

          <section className="dashboard-section">
            {data.monthWiseExpenses && data.monthWiseExpenses.length > 0 ? (
              <div className="glass-card" style={{ padding: '24px' }}>
                <h3>📊 Monthly Trend</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={data.monthWiseExpenses}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                    <XAxis dataKey="monthName" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--glass-border)', borderRadius: '12px' }}
                      formatter={(value) => `₹${value.toFixed(2)}`}
                    />
                    <Line type="monotone" dataKey="amount" stroke="var(--primary)" strokeWidth={3} dot={{ r: 6, fill: 'var(--primary)', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="glass-card empty-state" style={{ padding: '40px', textAlign: 'center' }}>
                <p>Add some expenses to see your yearly trend!</p>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default YearlyDashboard;
