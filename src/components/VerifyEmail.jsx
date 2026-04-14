import { useState, useEffect } from 'react';
import axios from 'axios';

function VerifyEmail({ userData, onVerificationSuccess, onBackToLogin }) {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes countdown
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    
    sendOTP();
    
    if (timeLeft > 0 && !canResend) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !canResend) {
      setCanResend(true);
    }
  }, [timeLeft, canResend]);

  const sendOTP = async () => {
    try {
    
      await axios.post('http://localhost:5000/api/auth/send-verification', {
        email: userData?.email
      });
      setMessage('Verification code sent to your email!');
    } catch (err) {
      setError('Failed to send verification code');
    }
  };

  const handleResendOTP = async () => {
    setError('');
    setMessage('');
    setLoading(true);
    await sendOTP();
    setTimeLeft(300);
    setCanResend(false);
    setLoading(false);
  };

  const handleOtpChange = (index, value) => {
    if (value.length > 1) return;
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const handleVerify = async () => {
    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      setError('Please enter the 6-digit verification code');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // API endpoint - replace with your actual backend
      const response = await axios.post('https://fresh-hub-theta.vercel.app/api/v1/auth/verify-otp', {
        email: userData?.email,
        otp: otpCode
      });

      if (response.data.success) {
        alert('Email verified successfully!');
        onVerificationSuccess();
      } else {
        setError('Invalid verification code. Please try again.');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="auth-container">
      <div className="auth-card verify-card">
        <button className="back-btn" onClick={onBackToLogin}>← Back to Login</button>
        
        <div className="verify-icon"></div>
        <h1>Verify Your Email</h1>
        
        <p className="verify-info">
          We've sent a 6-digit verification code to<br />
          <strong>{userData?.email}</strong>
        </p>

        {message && <div className="success-message">{message}</div>}
        {error && <div className="error-message">{error}</div>}

        <div className="otp-container">
          {otp.map((digit, index) => (
            <input
              key={index}
              id={`otp-${index}`}
              type="text"
              maxLength="1"
              className="otp-input"
              value={digit}
              onChange={(e) => handleOtpChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              disabled={loading}
              autoFocus={index === 0}
            />
          ))}
        </div>

        <button 
          className="verify-btn" 
          onClick={handleVerify} 
          disabled={loading}
        >
          {loading ? 'VERIFYING...' : 'VERIFY EMAIL'}
        </button>

        <div className="resend-section">
          {!canResend ? (
            <p className="resend-info">
              Resend code in <span className="timer">{formatTime(timeLeft)}</span>
            </p>
          ) : (
            <button 
              className="resend-btn" 
              onClick={handleResendOTP} 
              disabled={loading}
            >
              Resend Verification Code
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default VerifyEmail;