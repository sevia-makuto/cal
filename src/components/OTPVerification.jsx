import { useState, useEffect } from 'react';
import axios from 'axios';

function OTPVerification({ email, tempToken, onVerify, onCancel }) {
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [resendTimer, setResendTimer] = useState(0);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const handleVerify = async () => {
    if (!otpCode || otpCode.length !== 6) {
      setError('Please enter a valid 6-digit OTP code');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await axios.post('https://fresh-hub-theta.vercel.app/api/v1/auth/verify-otp', {
        email,
        otp: otpCode,
        tempToken: tempToken
      });

      setMessage('OTP verified successfully!');
      setTimeout(() => {
        onVerify(response.data);
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendTimer > 0) return;

    setLoading(true);
    setError('');
    setMessage('');

    try {
      await axios.post('https://fresh-hub-theta.vercel.app/api/v1/auth/resend-otp', {
        email,
        tempToken: tempToken
      });

      setMessage('New OTP sent to your email!');
      setResendTimer(60);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onCancel}>&times;</button>
        <div className="otp-icon">📧</div>
        <h2>Verify Your Email</h2>
        <p>We've sent a verification code to <strong>{email}</strong></p>
        
        {error && <div className="error-message">{error}</div>}
        {message && <div className="success-message">{message}</div>}
        
        <div className="input-group">
          <label htmlFor="otp">Enter OTP Code</label>
          <input
            type="text"
            id="otp"
            placeholder="000000"
            maxLength="6"
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
            disabled={loading}
            autoFocus
            className="otp-input"
          />
        </div>
        
        <button 
          className="verify-otp-btn" 
          onClick={handleVerify} 
          disabled={loading || !otpCode}
        >
          {loading ? 'VERIFYING...' : 'VERIFY OTP'}
        </button>
        
        <div className="resend-section">
          <p>Didn't receive the code?</p>
          <button 
            type="button" 
            className="resend-btn" 
            onClick={handleResend}
            disabled={loading || resendTimer > 0}
          >
            {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend OTP'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default OTPVerification;