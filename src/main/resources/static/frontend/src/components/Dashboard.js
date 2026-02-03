import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import './Dashboard.css';

function Dashboard() {
  const [budgetAlert, setBudgetAlert] = useState(null);
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth() + 1;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [alertRes, insightsRes] = await Promise.all([
          api.get(`/analytics/budget-alert?year=${year}&month=${month}`),
          api.get(`/analytics/insights?year=${year}&month=${month}`),
        ]);
        setBudgetAlert(alertRes.data);
        setInsights(insightsRes.data.insights || []);
      } catch (err) {
        console.error('Failed to load dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [year, month]);

  if (loading) return (
    <div className="dashboard-loading">
      <div className="loader"></div>
      <p>Building your financial overview...</p>
    </div>
  );

  return (
    <div className="dashboard-container animate-fade-in">
      <header className="dashboard-header-alt">
        <div className="header-info">
          <h1>Financial Overview</h1>
          <p className="text-muted">Track and analyze your spending habits</p>
        </div>
        <Link to="/add-expense" className="btn-primary">
          <span>➕</span> Add New Expense
        </Link>
      </header>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card glass-card primary">
          <div className="kpi-icon">💰</div>
          <div className="kpi-content">
            <span className="kpi-label">Monthly Budget</span>
            <h2 className="kpi-value">₹{budgetAlert?.budgetAmount || 0}</h2>
          </div>
        </div>
        <div className="kpi-card glass-card secondary">
          <div className="kpi-icon">💸</div>
          <div className="kpi-content">
            <span className="kpi-label">Month Spent</span>
            <h2 className="kpi-value">₹{budgetAlert?.spentAmount || 0}</h2>
          </div>
        </div>
        <div className="kpi-card glass-card accent">
          <div className="kpi-icon">📊</div>
          <div className="kpi-content">
            <span className="kpi-label">Budget Usage</span>
            <h2 className="kpi-value">{budgetAlert?.percentUsed || 0}%</h2>
          </div>
        </div>
      </div>

      <div className="dashboard-main-grid">
        <section className="dashboard-section">
          {budgetAlert && budgetAlert.hasBudget && (
            <div className={`budget-alert-card glass-card ${budgetAlert.alertLevel === 'EXCEEDED_100' ? 'critical' :
                budgetAlert.alertLevel === 'WARNING_70' ? 'warning' :
                  'info'
              }`}>
              <div className="alert-header">
                <h3>{budgetAlert.alertLevel === 'EXCEEDED_100' ? '⚠️ Budget Exceeded' : '💡 Budget Status'}</h3>
                <span className="status-pill">{budgetAlert.percentUsed}% Used</span>
              </div>
              <div className="alert-body">
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${Math.min(budgetAlert.percentUsed, 100)}%` }}
                  ></div>
                </div>
                <p>
                  {budgetAlert.alertLevel === 'EXCEEDED_100'
                    ? `You've exceeded your budget by ₹${budgetAlert.spentAmount - budgetAlert.budgetAmount}.`
                    : `You have ₹${budgetAlert.budgetAmount - budgetAlert.spentAmount} left for this month.`}
                </p>
              </div>
            </div>
          )}

          <div className="insights-card glass-card">
            <h3>💡 Spending Insights</h3>
            {insights.length > 0 ? (
              <ul className="insights-list-alt">
                {insights.map((insight, idx) => (
                  <li key={idx} className="insight-item">
                    <span className="bullet">⚡</span>
                    <p>{insight}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="empty-state">
                <p>Add more expenses to see personalized AI insights!</p>
              </div>
            )}
          </div>
        </section>

        <section className="quick-actions-grid">
          <Link to="/daily" className="action-card glass-card">
            <div className="action-icon">📅</div>
            <h4>Daily View</h4>
            <p>Today's spending</p>
          </Link>
          <Link to="/weekly" className="action-card glass-card">
            <div className="action-icon">📆</div>
            <h4>Weekly View</h4>
            <p>7-day analysis</p>
          </Link>
          <Link to="/monthly" className="action-card glass-card">
            <div className="action-icon">🗓️</div>
            <h4>Monthly View</h4>
            <p>Spending trends</p>
          </Link>
          <Link to="/yearly" className="action-card glass-card">
            <div className="action-icon">📈</div>
            <h4>Yearly View</h4>
            <p>Annual report</p>
          </Link>
          <Link to="/history" className="action-card glass-card">
            <div className="action-icon">📋</div>
            <h4>Full History</h4>
            <p>All transactions</p>
          </Link>
        </section>
      </div>
    </div>
  );
}

export default Dashboard;
