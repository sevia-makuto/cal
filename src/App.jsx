import { useState, useEffect } from 'react';
import Login from './components/Login';
import Signup from './components/Signup';
import Dashboard from './components/Dashboard';
import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword';
import VerifyEmail from './components/VerifyEmail';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('login');
  const [user, setUser] = useState(null);
  const [resetToken, setResetToken] = useState(null);
  const [tempUserData, setTempUserData] = useState(null);

  useEffect(() => {
    // Check if user is already logged in and verified
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    const isVerified = localStorage.getItem('isVerified');
    
    if (token && userData && isVerified === 'true') {
      setUser(JSON.parse(userData));
      setCurrentPage('dashboard');
    } else if (token && userData && isVerified !== 'true') {
      // User logged in but not verified
      setTempUserData(JSON.parse(userData));
      setCurrentPage('verify');
    }
  }, []);

  const handleLogin = (userData, token, needsVerification) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    
    if (needsVerification) {
      setTempUserData(userData);
      setCurrentPage('verify');
    } else {
      localStorage.setItem('isVerified', 'true');
      setUser(userData);
      setCurrentPage('dashboard');
    }
  };

  const handleVerificationSuccess = () => {
    localStorage.setItem('isVerified', 'true');
    setUser(tempUserData);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('isVerified');
    localStorage.removeItem('rememberedEmail');
    setUser(null);
    setTempUserData(null);
    setCurrentPage('login');
  };

  const handleForgotPassword = () => {
    setCurrentPage('forgot');
  };

  const handleResetPassword = (token) => {
    setResetToken(token);
    setCurrentPage('reset');
  };

  return (
    <div className="app">
      {currentPage === 'login' && (
        <Login 
          onLogin={handleLogin} 
          onSwitchToSignup={() => setCurrentPage('signup')}
          onForgotPassword={handleForgotPassword}
        />
      )}
      {currentPage === 'signup' && (
        <Signup 
          onSwitchToLogin={() => setCurrentPage('login')}
          onSignupSuccess={(userData) => {
            setTempUserData(userData);
            setCurrentPage('verify');
          }}
        />
      )}
      {currentPage === 'verify' && (
        <VerifyEmail 
          userData={tempUserData}
          onVerificationSuccess={handleVerificationSuccess}
          onBackToLogin={() => setCurrentPage('login')}
        />
      )}
      {currentPage === 'forgot' && (
        <ForgotPassword 
          onBackToLogin={() => setCurrentPage('login')}
          onResetSent={(message) => alert(message)}
        />
      )}
      {currentPage === 'reset' && (
        <ResetPassword 
          token={resetToken}
          onResetComplete={() => setCurrentPage('login')}
        />
      )}
      {currentPage === 'dashboard' && (
        <Dashboard user={user} onLogout={handleLogout} />
      )}
    </div>
  );
}

export default App;