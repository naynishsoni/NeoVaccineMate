import React from 'react';
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// --- Import All Components and Pages ---

// Core Components
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';
import Chatbot from './components/Chatbot';

// Public Pages
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';         // <-- ADD THIS
import FeaturesPage from './pages/FeaturesPage';   // <-- ADD THIS
import ContactPage from './pages/ContactPage';     // <-- ADD THIS
import FAQPage from './pages/FAQPage';             // <-- ADD THIS
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import AdminLoginPage from './pages/admin/AdminLoginPage';

// Parent-Facing Pages
import DashboardPage from './pages/DashboardPage';
import ChildDetailPage from './pages/ChildDetailPage';
import FullSchedulePage from './pages/FullSchedulePage';
import GrowthTrackerPage from './pages/GrowthTrackerPage';
import ResourcesPage from './pages/ResourcesPage';
import ProfilePage from './pages/ProfilePage';

// Admin Panel Pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import ManageVaccinesPage from './pages/admin/ManageVaccinesPage';
import UserManagementPage from './pages/admin/UserManagementPage';
import SystemReportsPage from './pages/admin/SystemReportsPage';
import SettingsPage from './pages/admin/SettingsPage';

// This component organizes all the page routes
function AppRoutes() {
  return (
    <Routes>
      {/* --- Public Routes --- */}
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />         {/* <-- ADD THIS */}
      <Route path="/features" element={<FeaturesPage />} />   {/* <-- ADD THIS */}
      <Route path="/contact" element={<ContactPage />} />     {/* <-- ADD THIS */}
      <Route path="/faq" element={<FAQPage />} />             {/* <-- ADD THIS */}
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} /> 

      {/* --- Parent Protected Routes --- */}
      <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
      <Route path="/child/:id" element={<PrivateRoute><ChildDetailPage /></PrivateRoute>} />
      <Route path="/schedule" element={<PrivateRoute><FullSchedulePage /></PrivateRoute>} />
      <Route path="/growth-tracker" element={<PrivateRoute><GrowthTrackerPage /></PrivateRoute>} />
      <Route path="/resources" element={<PrivateRoute><ResourcesPage /></PrivateRoute>} />
      <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />

      {/* --- Admin Protected Routes --- */}
      <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
      <Route path="/admin/vaccines" element={<AdminRoute><ManageVaccinesPage /></AdminRoute>} />
      <Route path="/admin/users" element={<AdminRoute><UserManagementPage /></AdminRoute>} />
      <Route path="/admin/reports" element={<AdminRoute><SystemReportsPage /></AdminRoute>} />
      <Route path="/admin/settings" element={<AdminRoute><SettingsPage /></AdminRoute>} />
    </Routes>
  );
}

// The main App component, which provides the router, auth context, and global chatbot
function SampleRecords() {
  const [rows, setRows] = React.useState(null);
  React.useEffect(() => {
    const controller = new AbortController();
    fetch('/api/demo', { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Unavailable');
        return response.json();
      })
      .then(data => setRows(data.records))
      .catch(() => { if (!controller.signal.aborted) setRows([]); });
    return () => controller.abort();
  }, []);
  if (!rows) return <p role="status">Loading sample visits…</p>;
  if (!rows.length) return <p role="status">Sample visits are temporarily unavailable. Please reload.</p>;
  return rows.map(({label, visits}) => (
    <details key={label} className="p-4 rounded-xl bg-indigo-50 my-4">
      <summary className="cursor-pointer">{label} · {visits.length} sample {visits.length === 1 ? 'record' : 'records'}</summary>
      {visits.map(month => <p key={month} className="my-2">{month} · Sample visit recorded</p>)}
    </details>
  ));
}

function App() {
  if (process.env.REACT_APP_PORTFOLIO === 'true') {
    return <Router><AuthProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/faq" element={<FAQPage />} />
        <Route path="*" element={<main className="max-w-xl mx-auto p-8 mt-12">
          <Link to="/" className="text-indigo-700">← NeoVaccineMate</Link>
          <h1 className="text-3xl font-bold my-6">Family records demo</h1>
          <p>Explore two fictional profiles. Open your account to schedule and track sample visits.</p>
          <a className="text-indigo-700 underline" href="/account/">Sign in or register</a>
          <SampleRecords />
          <a href="https://github.com/naynishsoni/NeoVaccineMate">View source on GitHub</a>
        </main>} />
      </Routes>
      <a href="/account/" className="fixed bottom-20 left-4 py-2 px-4 bg-white border rounded-full text-indigo-800 z-50">My account</a>
      <Link className="fixed bottom-4 left-4 bg-indigo-900 text-white rounded-full px-4 py-2 z-50" to="/demo">Portfolio demo · View sample records →</Link>
    </AuthProvider></Router>;
  }
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
        {/* The Chatbot lives here, making it globally available on all pages */}
        <Chatbot />
      </AuthProvider>
    </Router>
  );
}

export default App;