import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import api from '../../utils/api';
import { startOfWeek, format } from 'date-fns';
import '../Dashboard.css';

function WeeklyDashboard() {
  const [startOfWeekDate, setStartOfWeekDate] = useState(
    format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd')
  );
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, [startOfWeekDate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/analytics/weekly?startOfWeek=${startOfWeekDate}`);
      setData(response.data);
    } catch (err) {
      console.error('Failed to load weekly data', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="container">Loading...</div>;

  return (
    <div className="dashboard-container animate-fade-in">
      <header className="dashboard-header-alt">
        <div className="header-info">
          <h1>Weekly Dashboard</h1>
          <p className="text-muted">Viewing week starting from {startOfWeekDate}</p>
        </div>
        <div className="form-group" style={{ margin: 0 }}>
          <input
            type="date"
            value={startOfWeekDate}
            onChange={(e) => setStartOfWeekDate(e.target.value)}
          />
        </div>
      </header>

      {data && (
        <div className="dashboard-main-grid">
          <section className="dashboard-section">
            <div className="glass-card kpi-card primary">
              <div className="kpi-icon">📅</div>
              <div className="kpi-content">
                <span className="kpi-label">Weekly Total</span>
                <h2 className="kpi-value">₹{data.weeklyTotal}</h2>
              </div>
            </div>
            <div className="glass-card kpi-card secondary">
              <div className="kpi-icon">📈</div>
              <div className="kpi-content">
                <span className="kpi-label">Daily Average</span>
                <h2 className="kpi-value">₹{data.averageDailySpending}</h2>
              </div>
            </div>
          </section>

          <section className="dashboard-section">
            {data.dayWiseExpenses && data.dayWiseExpenses.length > 0 ? (
              <div className="glass-card" style={{ padding: '24px' }}>
                <h3>📊 Daily Trends</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={data.dayWiseExpenses}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                    <XAxis dataKey="day" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip
                      cursor={{ fill: 'rgba(var(--primary-h), var(--primary-s), var(--primary-l), 0.05)' }}
                      contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--glass-border)', borderRadius: '12px' }}
                      formatter={(value) => `₹${value.toFixed(2)}`}
                    />
                    <Bar dataKey="amount" fill="var(--primary)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="glass-card empty-state" style={{ padding: '40px', textAlign: 'center' }}>
                <p>No expenses recorded for this week.</p>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default WeeklyDashboard;
