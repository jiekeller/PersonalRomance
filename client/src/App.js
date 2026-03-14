import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, NavLink, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginForm from './components/auth/LoginForm';
import RegisterForm from './components/auth/RegisterForm';
import ProfileSetup from './components/profile/ProfileSetup';
import BrowseCard from './components/browse/BrowseCard';
import MatchesList from './components/matches/MatchesList';
import MessageThread from './components/messages/MessageThread';
import { colors } from './styles';

// Redirects to /login if not authenticated
function PrivateRoute({ children }) {
  const { isAuth } = useAuth();
  return isAuth ? children : <Navigate to="/login" replace />;
}

function Nav() {
  const { isAuth, logout } = useAuth();
  const navigate = useNavigate();

  if (!isAuth) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const linkStyle = ({ isActive }) => ({
    color: isActive ? colors.accent : '#555',
    fontWeight: isActive ? 700 : 500,
    textDecoration: 'none',
    fontSize: 14,
  });

  return (
    <nav style={navStyle}>
      <span style={{ fontWeight: 800, color: colors.accent, fontSize: 20, letterSpacing: -0.5 }}>PR</span>
      <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
        <NavLink to="/browse" style={linkStyle}>Browse</NavLink>
        <NavLink to="/matches" style={linkStyle}>Matches</NavLink>
        <NavLink to="/profile" style={linkStyle}>Profile</NavLink>
        <button onClick={handleLogout} style={logoutBtn}>Log out</button>
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Nav />
        <Routes>
          <Route path="/login"    element={<LoginForm />} />
          <Route path="/register" element={<RegisterForm />} />
          <Route path="/profile"  element={<PrivateRoute><ProfileSetup /></PrivateRoute>} />
          <Route path="/browse"   element={<PrivateRoute><BrowseCard /></PrivateRoute>} />
          <Route path="/matches"  element={<PrivateRoute><MatchesList /></PrivateRoute>} />
          <Route path="/messages/:match_id" element={<PrivateRoute><MessageThread /></PrivateRoute>} />
          <Route path="/" element={<Navigate to="/browse" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

const navStyle = {
  height: 56,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '0 24px',
  background: '#fff',
  borderBottom: '1px solid #eee',
  position: 'sticky',
  top: 0,
  zIndex: 10,
};

const logoutBtn = {
  background: 'none',
  border: '1.5px solid #ddd',
  borderRadius: 8,
  padding: '6px 14px',
  fontSize: 13,
  cursor: 'pointer',
  color: '#555',
  fontWeight: 500,
};
