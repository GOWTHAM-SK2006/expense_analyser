import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import './Layout.css';

function Layout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: '📊' },
    { path: '/add-expense', label: 'Add Expense', icon: '➕' },
    { path: '/history', label: 'History', icon: '📋' },
    { path: '/daily', label: 'Daily View', icon: '📅' },
    { path: '/weekly', label: 'Weekly View', icon: '📆' },
    { path: '/monthly', label: 'Monthly View', icon: '🗓️' },
    { path: '/yearly', label: 'Yearly View', icon: '📈' },
  ];

  return (
    <div className={`layout-container ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-emoji">💸</span>
            <span className="logo-text">Expense<br />Analyzer</span>
          </div>
          <button
            className="sidebar-toggle"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            {isSidebarOpen ? '◀' : '▶'}
          </button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="user-avatar">
              {user?.username?.[0]?.toUpperCase() || 'U'}
            </div>
            {isSidebarOpen && (
              <div className="user-info">
                <span className="user-name">{user?.username || 'User'}</span>
                <span className="user-role">Member</span>
              </div>
            )}
          </div>
          <button onClick={handleLogout} className="logout-btn">
            <span className="nav-icon">🚪</span>
            {isSidebarOpen && <span className="nav-label">Logout</span>}
          </button>
        </div>
      </aside>

      <div className="main-wrapper">
        <header className="top-header">
          <div className="header-left">
            {!isSidebarOpen && (
              <button
                className="header-toggle"
                onClick={() => setIsSidebarOpen(true)}
              >
                ☰
              </button>
            )}
            <h2 className="page-title">Welcome back, {user?.username || 'User'}!</h2>
          </div>
          <div className="header-right">
            <button onClick={toggleTheme} className="theme-switcher">
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
            <div className="header-date">
              {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </div>
          </div>
        </header>

        <main className="content-area">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default Layout;
