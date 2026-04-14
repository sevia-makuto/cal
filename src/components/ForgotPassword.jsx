import { useState } from 'react';
import axios from 'axios';

function ForgotPassword({ onBackToLogin, onResetSent }) {
  const [identifier, setIdentifier] = useState('');
  const [method, setMethod] = useState('email');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);

    try {
      // API endpoint - replace with your actual backend
      const response = await axios.post('http://localhost:5000/api/password-reset/request', {
        identifier,
        method
      });

      setMessage(response.data.message);
      onResetSent(response.data.message);
      
      setTimeout(() => {
        onBackToLogin();
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send reset instructions');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <button className="back-btn" onClick={onBackToLogin}>← Back to Login</button>
        <h1>Reset Password</h1>
        <p className="reset-info">Choose how you want to receive the reset link/code</p>

        {message && <div className="success-message">{message}</div>}
        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="identifier">Email or Phone Number</label>
            <input
              type="text"
              id="identifier"
              placeholder="e.g., kamau@gmail.com or +254712345678"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="method-selector">
            <label className="method-label">
              <input
                type="radio"
                value="email"
                checked={method === 'email'}
                onChange={() => setMethod('email')}
                disabled={loading}
              />
              <span>📧 Email</span>
            </label>
            <label className="method-label">
              <input
                type="radio"
                value="sms"
                checked={method === 'sms'}
                onChange={() => setMethod('sms')}
                disabled={loading}
              />
              <span>📱 SMS</span>
            </label>
            <label className="method-label">
              <input
                type="radio"
                value="whatsapp"
                checked={method === 'whatsapp'}
                onChange={() => setMethod('whatsapp')}
                disabled={loading}
              />
              <span>💬 WhatsApp</span>
            </label>
          </div>

          <button type="submit" className="reset-btn" disabled={loading}>
            {loading ? 'SENDING...' : 'Send Reset Instructions'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ForgotPassword;