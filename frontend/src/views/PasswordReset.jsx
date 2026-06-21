import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useToast } from '../components/Toast';
import api from '../api/axios';

// Step 1: Enter email
function StepEmail({ onNext }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { addToast } = useToast();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const { data } = await api.post('/api/password-reset/', { email });
      addToast('Reset code sent to your email!', 'success');
      onNext({ userId: data.user_id, email });
    } catch (err) {
      // Even on error show generic message (security)
      addToast('If this email exists, a reset code has been sent.', 'info');
      onNext({ userId: null, email });
    } finally {
      setLoading(false); }
  };

  return (
    <div>
      <div className="text-center mb-4">
        <div style={{ width: 68, height: 68, borderRadius: 18, margin: '0 auto 18px', background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(21,101,192,0.3)' }}>
          <i className="bi bi-lock-fill text-white" style={{ fontSize: 26 }}></i>
        </div>
        <h2 style={{ fontSize: '1.8rem', marginBottom: 8 }}>Forgot Password?</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
          Enter your email and we'll send you a reset code
        </p>
      </div>

      <div className="glass-card" style={{ padding: '36px' }}>
        {error && <div className="alert-custom alert-error mb-4"><i className="bi bi-exclamation-triangle-fill"></i><span>{error}</span></div>}
        <form onSubmit={submit}>
          <div className="mb-4">
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, marginBottom: 8, color: 'var(--text-secondary)' }}>Email Address</label>
            <div style={{ position: 'relative' }}>
              <i className="bi bi-envelope" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}></i>
              <input className="form-control-custom" style={{ paddingLeft: 38 }} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" required />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary-custom w-100" style={{ justifyContent: 'center', padding: '12px', fontSize: '1rem' }}>
            {loading ? <><span className="spinner-border spinner-border-sm"></span> Sending...</> : <><i className="bi bi-send"></i> Send Reset Code</>}
          </button>
        </form>
        <div className="text-center mt-3">
          <Link to="/login" style={{ color: 'var(--primary)', fontSize: '0.9rem', fontWeight: 600 }}>
            <i className="bi bi-arrow-left me-1"></i>Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}

// Step 2: Enter OTP
function StepOTP({ userId, email, onNext, onBack }) {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [resending, setResending] = useState(false);
  const inputRefs = useRef([]);
  const { addToast } = useToast();

  useEffect(() => {
    inputRefs.current[0]?.focus();
    const timer = setInterval(() => {
      setCountdown(c => { if (c <= 1) { clearInterval(timer); setCanResend(true); return 0; } return c - 1; });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp]; newOtp[index] = value.slice(-1); setOtp(newOtp); setError('');
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) inputRefs.current[index - 1]?.focus();
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) { setOtp(pasted.split('')); inputRefs.current[5]?.focus(); }
  };

  const verify = async () => {
    const code = otp.join('');
    if (code.length !== 6) { setError('Enter all 6 digits.'); return; }
    onNext({ otp: code });
  };

  const resend = async () => {
    setResending(true);
    try {
      await api.post('/api/password-reset/', { email });
      addToast('New reset code sent!', 'success');
      setOtp(['', '', '', '', '', '']); setCountdown(60); setCanResend(false);
      const timer = setInterval(() => {
        setCountdown(c => { if (c <= 1) { clearInterval(timer); setCanResend(true); return 0; } return c - 1; });
      }, 1000);
      inputRefs.current[0]?.focus();
    } catch { addToast('Failed to resend. Try again.', 'error'); }
    finally { setResending(false); }
  };

  return (
    <div>
      <div className="text-center mb-4">
        <div style={{ width: 68, height: 68, borderRadius: 18, margin: '0 auto 18px', background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(21,101,192,0.3)' }}>
          <i className="bi bi-shield-lock text-white" style={{ fontSize: 26 }}></i>
        </div>
        <h2 style={{ fontSize: '1.8rem', marginBottom: 8 }}>Enter Reset Code</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
          Code sent to <strong style={{ color: 'var(--primary)' }}>{email}</strong>
        </p>
      </div>

      <div className="glass-card" style={{ padding: '36px' }}>
        {error && <div className="alert-custom alert-error mb-4"><i className="bi bi-exclamation-triangle-fill"></i><span>{error}</span></div>}

        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 28 }}>
          {otp.map((digit, index) => (
            <input key={index} ref={el => inputRefs.current[index] = el}
              type="text" inputMode="numeric" maxLength={1} value={digit}
              onChange={e => handleChange(index, e.target.value)}
              onKeyDown={e => handleKeyDown(index, e)}
              onPaste={handlePaste}
              style={{ width: 52, height: 60, textAlign: 'center', fontSize: '1.6rem', fontWeight: 800, border: `2px solid ${digit ? 'var(--primary)' : 'var(--border)'}`, borderRadius: 12, background: digit ? 'var(--surface-3)' : 'var(--surface)', color: 'var(--text-primary)', outline: 'none', transition: 'var(--transition)', fontFamily: 'monospace', boxShadow: digit ? '0 0 0 3px rgba(21,101,192,0.12)' : 'none' }}
            />
          ))}
        </div>

        <button onClick={verify} disabled={loading || otp.join('').length !== 6} className="btn-primary-custom w-100" style={{ justifyContent: 'center', padding: '12px', fontSize: '1rem', marginBottom: 12 }}>
          {loading ? <><span className="spinner-border spinner-border-sm"></span> Verifying...</> : <><i className="bi bi-check-circle"></i> Verify Code</>}
        </button>

        <div className="text-center mb-3">
          {canResend
            ? <button onClick={resend} disabled={resending} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem' }}>
                {resending ? 'Sending...' : <><i className="bi bi-arrow-repeat me-1"></i>Resend Code</>}
              </button>
            : <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: 0 }}>Resend in <strong style={{ color: 'var(--primary)' }}>{countdown}s</strong></p>
          }
        </div>

        <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '0.88rem', width: '100%', textAlign: 'center' }}>
          <i className="bi bi-arrow-left me-1"></i>Use different email
        </button>
      </div>
    </div>
  );
}

// Step 3: Set new password
function StepNewPassword({ userId, otp, onSuccess }) {
  const [form, setForm] = useState({ new_password: '', confirm_password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);
  const { addToast } = useToast();

  const strength = () => {
    const p = form.new_password; if (!p) return 0;
    let s = 0;
    if (p.length >= 8) s++; if (/[A-Z]/.test(p)) s++; if (/[0-9]/.test(p)) s++; if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  };
  const strLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const strColor = ['', '#dc2626', '#d97706', '#16a34a', '#15803d'];
  const s = strength();

  const submit = async (e) => {
    e.preventDefault();
    if (form.new_password !== form.confirm_password) { setError('Passwords do not match.'); return; }
    if (form.new_password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    setLoading(true); setError('');
    try {
      await api.post('/api/password-reset/verify/', { user_id: userId, otp, new_password: form.new_password });
      addToast('Password reset successfully! You can now login.', 'success');
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Reset failed. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div className="text-center mb-4">
        <div style={{ width: 68, height: 68, borderRadius: 18, margin: '0 auto 18px', background: 'linear-gradient(135deg, #2E7D32 0%, #00ACC1 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(46,125,50,0.3)' }}>
          <i className="bi bi-key-fill text-white" style={{ fontSize: 26 }}></i>
        </div>
        <h2 style={{ fontSize: '1.8rem', marginBottom: 8 }}>Set New Password</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Choose a strong password for your account</p>
      </div>

      <div className="glass-card" style={{ padding: '36px' }}>
        {error && <div className="alert-custom alert-error mb-4"><i className="bi bi-exclamation-triangle-fill"></i><span>{error}</span></div>}
        <form onSubmit={submit}>
          <div className="mb-3">
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, marginBottom: 8, color: 'var(--text-secondary)' }}>New Password</label>
            <div style={{ position: 'relative' }}>
              <i className="bi bi-lock" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}></i>
              <input className="form-control-custom" style={{ paddingLeft: 38, paddingRight: 44 }}
                type={showPass ? 'text' : 'password'} value={form.new_password}
                onChange={e => setForm(f => ({ ...f, new_password: e.target.value }))}
                placeholder="Min. 8 characters" required />
              <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <i className={`bi bi-eye${showPass ? '-slash' : ''}`}></i>
              </button>
            </div>
            {form.new_password && (
              <div className="mt-2">
                <div className="d-flex gap-1 mb-1">
                  {[1,2,3,4].map(i => <div key={i} style={{ height: 3, flex: 1, borderRadius: 2, background: i <= s ? strColor[s] : 'var(--border)', transition: 'background 0.3s' }}></div>)}
                </div>
                <span style={{ fontSize: '0.78rem', color: strColor[s] }}>{strLabel[s]}</span>
              </div>
            )}
          </div>
          <div className="mb-4">
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, marginBottom: 8, color: 'var(--text-secondary)' }}>Confirm Password</label>
            <div style={{ position: 'relative' }}>
              <i className="bi bi-lock-fill" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}></i>
              <input className="form-control-custom" style={{ paddingLeft: 38 }}
                type="password" value={form.confirm_password}
                onChange={e => setForm(f => ({ ...f, confirm_password: e.target.value }))}
                placeholder="Repeat password" required />
            </div>
            {form.confirm_password && form.new_password !== form.confirm_password && (
              <p style={{ color: 'var(--danger)', fontSize: '0.8rem', marginTop: 4 }}>Passwords do not match</p>
            )}
          </div>
          <button type="submit" disabled={loading} className="btn-primary-custom w-100" style={{ justifyContent: 'center', padding: '12px', fontSize: '1rem' }}>
            {loading ? <><span className="spinner-border spinner-border-sm"></span> Resetting...</> : <><i className="bi bi-check2-circle"></i> Reset Password</>}
          </button>
        </form>
      </div>
    </div>
  );
}

// Step 4: Success
function StepSuccess() {
  const navigate = useNavigate();
  useEffect(() => { const t = setTimeout(() => navigate('/login'), 4000); return () => clearTimeout(t); }, [navigate]);
  return (
    <div className="text-center">
      <div className="glass-card" style={{ padding: '48px 36px' }}>
        <div style={{ width: 80, height: 80, borderRadius: 20, margin: '0 auto 20px', background: 'linear-gradient(135deg, #2E7D32 0%, #00ACC1 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(46,125,50,0.3)' }}>
          <i className="bi bi-check-lg text-white" style={{ fontSize: 36 }}></i>
        </div>
        <h2 style={{ fontSize: '1.8rem', marginBottom: 10, color: 'var(--success)' }}>Password Reset!</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>Your password has been reset successfully. Redirecting to login...</p>
        <Link to="/login" className="btn-primary-custom" style={{ justifyContent: 'center' }}>
          <i className="bi bi-box-arrow-in-right"></i> Go to Login
        </Link>
      </div>
    </div>
  );
}

export default function PasswordReset() {
  const [step, setStep] = useState(1);
  const [data, setData] = useState({ userId: null, email: '', otp: '' });

  return (
    <div style={{ minHeight: 'calc(100vh - var(--navbar-h))', display: 'flex', alignItems: 'center', padding: '48px 16px' }}>
      <div style={{ width: '100%', maxWidth: 460, margin: '0 auto' }}>
        {/* Progress indicator */}
        {step < 4 && (
          <div className="d-flex align-items-center justify-content-center gap-2 mb-5 fade-in">
            {['Email', 'Verify Code', 'New Password'].map((label, i) => (
              <div key={i} className="d-flex align-items-center gap-2">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: step > i + 1 ? 'var(--success)' : step === i + 1 ? 'var(--primary)' : 'var(--border)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700, transition: 'var(--transition)' }}>
                    {step > i + 1 ? <i className="bi bi-check"></i> : i + 1}
                  </div>
                  <span style={{ fontSize: '0.8rem', color: step === i + 1 ? 'var(--primary)' : 'var(--text-muted)', fontWeight: step === i + 1 ? 700 : 400 }}>{label}</span>
                </div>
                {i < 2 && <div style={{ width: 24, height: 2, background: step > i + 1 ? 'var(--success)' : 'var(--border)', transition: 'var(--transition)' }}></div>}
              </div>
            ))}
          </div>
        )}

        <div className="fade-in">
          {step === 1 && <StepEmail onNext={(d) => { setData(p => ({ ...p, ...d })); setStep(2); }} />}
          {step === 2 && <StepOTP userId={data.userId} email={data.email} onNext={(d) => { setData(p => ({ ...p, ...d })); setStep(3); }} onBack={() => setStep(1)} />}
          {step === 3 && <StepNewPassword userId={data.userId} otp={data.otp} onSuccess={() => setStep(4)} />}
          {step === 4 && <StepSuccess />}
        </div>
      </div>
    </div>
  );
}
