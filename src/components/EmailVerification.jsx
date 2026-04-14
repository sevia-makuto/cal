import { useState, useEffect } from 'react';
import axios from 'axios';

function EmailVerification({ email, onVerificationComplete, onResendCode }) {
  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [timeLeft, setTimeLeft] = useState(60);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    if (timeLeft > 0 && !canResend) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !canResend) {
      setCanResend(true);
    }
  }, [timeLeft, canResend]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const response = await axios.post('https://fresh-hub-theta.vercel.app/api/v1/auth/verify-email', {
        email,
        code: verificationCode
      });

      setMessage(response.data.message);
      setTimeout(() => {
        onVerificationComplete();
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const response = await axios.post('https://fresh-hub-theta.vercel.app/api/v1/auth/resend-verification', {
        email
      });

      setMessage('Verification code resent successfully!');
      setTimeLeft(60);
      setCanResend(false);
      onResendCode();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to resend code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card verification-card">
        <div className="verification-icon">📧</div>
        <h1>Verify Your Email</h1>
        
        <p className="verification-info">
          We've sent a verification code to <strong>{email}</strong>
        </p>
        <p className="verification-instruction">
          Please enter the 6-digit code below to verify your email address.
        </p>

        {message && <div className="success-message">{message}</div>}
        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleVerify}>
          <div className="input-group">
            <label htmlFor="verificationCode">Verification Code</label>
            <input
              type="text"
              id="verificationCode"
              placeholder="Enter 6-digit code"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              maxLength="6"
              required
              disabled={loading}
              className="code-input"
            />
          </div>

          <button type="submit" className="verify-btn" disabled={loading}>
            {loading ? 'VERIFYING...' : 'VERIFY EMAIL'}
          </button>
        </form>

        <div className="resend-section">
          {canResend ? (
            <button 
              type="button" 
              className="resend-btn"
              onClick={handleResendCode}
              disabled={loading}
            >
              Resend Verification Code
            </button>
          ) : (
            <p className="resend-timer">
              Resend code in {timeLeft} seconds
            </p>
          )}
        </div>

        <p className="verification-help">
          Didn't receive the code? Check your spam folder or contact support.
        </p>
      </div>
    </div>
  );
}

export default EmailVerification;