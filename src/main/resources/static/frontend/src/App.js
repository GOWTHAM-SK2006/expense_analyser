import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import Dashboard from './components/Dashboard';
import ExpenseForm from './components/expense/ExpenseForm';
import ExpenseHistory from './components/expense/ExpenseHistory';
import DailyDashboard from './components/dashboards/DailyDashboard';
import WeeklyDashboard from './components/dashboards/WeeklyDashboard';
import MonthlyDashboard from './components/dashboards/MonthlyDashboard';
import YearlyDashboard from './components/dashboards/YearlyDashboard';
import Layout from './components/Layout';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import './App.css';

function PrivateRoute({ children }) {
  const { token } = useAuth();
  return token ? children : <Navigate to="/login" />;
}

function AppContent() {
  const { theme } = useTheme();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="add-expense" element={<ExpenseForm />} />
          <Route path="edit-expense/:id" element={<ExpenseForm />} />
          <Route path="history" element={<ExpenseHistory />} />
          <Route path="daily" element={<DailyDashboard />} />
          <Route path="weekly" element={<WeeklyDashboard />} />
          <Route path="monthly" element={<MonthlyDashboard />} />
          <Route path="yearly" element={<YearlyDashboard />} />
        </Route>
      </Routes>
    </Router>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
