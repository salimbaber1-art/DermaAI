import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/api/login/', form);
      login(data.user, data.tokens);
      navigate(from, { replace: true });
    } catch (err) {
      const errData = err.response?.data;
      if (errData?.requires_verification) {
        navigate('/verify-email', { state: { user_id: errData.user_id, email: errData.email } });
        return;
      }
      setError(errData?.error || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: 'calc(100vh - var(--navbar-h))', display: 'flex', alignItems: 'center', padding: '48px 16px' }}>
      <div style={{ width: '100%', maxWidth: 460, margin: '0 auto' }}>
        {/* Header */}
        <div className="text-center mb-4 fade-in">
          <div style={{
            width: 56, height: 56, borderRadius: 16, margin: '0 auto 16px',
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 6px 20px rgba(21,101,192,0.3)'
          }}>
            <i className="bi bi-activity text-white" style={{ fontSize: 24 }}></i>
          </div>
          <h2 style={{ fontSize: '1.8rem', marginBottom: 8 }}>Welcome Back</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Sign in to your DermaAI account
          </p>
        </div>

        <div className="glass-card fade-in fade-in-1" style={{ padding: '36px' }}>
          {error && (
            <div className="alert-custom alert-error mb-4">
              <i className="bi bi-exclamation-triangle-fill"></i>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={submit}>
            <div className="mb-3">
              <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, marginBottom: 8, color: 'var(--text-secondary)' }}>
                Email or Username
              </label>
              <div style={{ position: 'relative' }}>
                <i className="bi bi-person" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}></i>
                <input
                  className="form-control-custom"
                  style={{ paddingLeft: 40 }}
                  name="username"
                  value={form.username}
                  onChange={handle}
                  placeholder="your@email.com"
                  required
                  autoComplete="username"
                />
              </div>
            </div>

            <div className="mb-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <label style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Password</label>
                <Link to="/forgot-password" style={{ fontSize: '0.82rem', color: 'var(--primary)' }}>Forgot password?</Link>
              </div>
              <div style={{ position: 'relative' }}>
                <i className="bi bi-lock" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}></i>
                <input
                  className="form-control-custom"
                  style={{ paddingLeft: 40, paddingRight: 46 }}
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handle}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                >
                  <i className={`bi bi-eye${showPass ? '-slash' : ''}`}></i>
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary-custom w-100"
              disabled={loading}
              style={{ justifyContent: 'center', padding: '12px', fontSize: '1rem' }}
            >
              {loading ? (
                <><span className="spinner-border spinner-border-sm me-2" role="status"></span>Signing in...</>
              ) : (
                <><i className="bi bi-box-arrow-in-right"></i>Sign In</>
              )}
            </button>
          </form>

          <div className="text-center mt-4" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>Create one free</Link>
          </div>
        </div>

        <p className="text-center mt-4 fade-in fade-in-2" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
          <i className="bi bi-shield-lock me-1"></i>
          Your data is encrypted and protected. DermaAI does not share your information.
        </p>
      </div>
    </div>
  );
}
