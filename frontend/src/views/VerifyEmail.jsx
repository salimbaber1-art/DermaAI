import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import api from '../api/axios';

export default function VerifyEmail() {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef([]);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { addToast } = useToast();

  // Get user_id and email from navigation state
  const userId = location.state?.user_id;
  const email = location.state?.email;

  useEffect(() => {
    if (!userId) {
      navigate('/register');
      return;
    }
    inputRefs.current[0]?.focus();

    // Countdown timer
    const timer = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) { clearInterval(timer); setCanResend(true); return 0; }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [userId, navigate]);

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    setError('');
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setOtp(pasted.split(''));
      inputRefs.current[5]?.focus();
    }
  };

  const handleVerify = async () => {
    const otpCode = otp.join('');
    if (otpCode.length !== 6) { setError('Please enter all 6 digits.'); return; }

    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/api/verify-email/', { user_id: userId, otp: otpCode });
      addToast('Email verified successfully! Welcome to DermaAI! 🎉', 'success');
      login(data.user, data.tokens);
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.error || 'Invalid code. Please try again.';
      setError(msg);
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await api.post('/api/resend-otp/', { user_id: userId });
      addToast('New verification code sent to your email!', 'success');
      setCountdown(60);
      setCanResend(false);
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
      const timer = setInterval(() => {
        setCountdown(c => { if (c <= 1) { clearInterval(timer); setCanResend(true); return 0; } return c - 1; });
      }, 1000);
    } catch {
      addToast('Failed to resend. Please try again.', 'error');
    } finally {
      setResending(false);
    }
  };

  return (
    <div style={{ minHeight: 'calc(100vh - var(--navbar-h))', display: 'flex', alignItems: 'center', padding: '48px 16px' }}>
      <div style={{ width: '100%', maxWidth: 460, margin: '0 auto' }}>
        <div className="text-center mb-4 fade-in">
          <div style={{ width: 72, height: 72, borderRadius: 20, margin: '0 auto 20px', background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(21,101,192,0.3)' }}>
            <i className="bi bi-envelope-check text-white" style={{ fontSize: 30 }}></i>
          </div>
          <h2 style={{ fontSize: '1.8rem', marginBottom: 8 }}>Verify Your Email</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
            We sent a 6-digit verification code to<br />
            <strong style={{ color: 'var(--primary)' }}>{email}</strong>
          </p>
        </div>

        <div className="glass-card fade-in fade-in-1" style={{ padding: '36px' }}>
          {error && (
            <div className="alert-custom alert-error mb-4">
              <i className="bi bi-exclamation-triangle-fill"></i>
              <span>{error}</span>
            </div>
          )}

          {/* OTP input boxes */}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 28 }}>
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={el => inputRefs.current[index] = el}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={e => handleChange(index, e.target.value)}
                onKeyDown={e => handleKeyDown(index, e)}
                onPaste={handlePaste}
                style={{
                  width: 52, height: 60, textAlign: 'center',
                  fontSize: '1.6rem', fontWeight: 800,
                  border: `2px solid ${digit ? 'var(--primary)' : 'var(--border)'}`,
                  borderRadius: 12, background: digit ? 'var(--surface-3)' : 'var(--surface)',
                  color: 'var(--text-primary)', outline: 'none',
                  transition: 'var(--transition)', fontFamily: 'monospace',
                  boxShadow: digit ? '0 0 0 3px rgba(21,101,192,0.12)' : 'none'
                }}
              />
            ))}
          </div>

          <button
            onClick={handleVerify}
            disabled={loading || otp.join('').length !== 6}
            className="btn-primary-custom w-100"
            style={{ justifyContent: 'center', padding: '13px', fontSize: '1rem', marginBottom: 16 }}
          >
            {loading
              ? <><span className="spinner-border spinner-border-sm"></span> Verifying...</>
              : <><i className="bi bi-check-circle"></i> Verify Email</>
            }
          </button>

          <div className="text-center">
            {canResend ? (
              <button
                onClick={handleResend}
                disabled={resending}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)', fontWeight: 600, fontSize: '0.92rem' }}
              >
                {resending ? 'Sending...' : <><i className="bi bi-arrow-repeat me-1"></i>Resend Code</>}
              </button>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: 0 }}>
                Resend code in <strong style={{ color: 'var(--primary)' }}>{countdown}s</strong>
              </p>
            )}
          </div>
        </div>

        <div className="glass-card mt-3 fade-in fade-in-2" style={{ padding: '16px 20px', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <i className="bi bi-info-circle" style={{ color: 'var(--primary)', flexShrink: 0, marginTop: 2 }}></i>
          <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            <strong>Didn't receive the email?</strong> Check your spam/junk folder. The code expires in 10 minutes.
          </div>
        </div>
      </div>
    </div>
  );
}
