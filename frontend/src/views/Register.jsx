import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Register() {
  const [form, setForm] = useState({ first_name: '', last_name: '', username: '', email: '', password: '', password_confirm: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handle = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setErrors(err => ({ ...err, [e.target.name]: null, general: null }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      const { data } = await api.post('/api/register/', form);
      navigate('/verify-email', { state: { user_id: data.user_id, email: data.email } });
    } catch (err) {
      const data = err.response?.data;
      if (data && typeof data === 'object') setErrors(data);
      else setErrors({ general: 'Registration failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const strength = () => {
    const p = form.password;
    if (!p) return 0;
    let s = 0;
    if (p.length >= 8) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  };

  const strLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const strColor = ['', '#dc2626', '#d97706', '#16a34a', '#15803d'];
  const s = strength();

  return (
    <div style={{ minHeight: 'calc(100vh - var(--navbar-h))', display: 'flex', alignItems: 'center', padding: '48px 16px' }}>
      <div style={{ width: '100%', maxWidth: 520, margin: '0 auto' }}>
        <div className="text-center mb-4 fade-in">
          <div style={{
            width: 56, height: 56, borderRadius: 16, margin: '0 auto 16px',
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 6px 20px rgba(21,101,192,0.3)'
          }}>
            <i className="bi bi-person-plus text-white" style={{ fontSize: 22 }}></i>
          </div>
          <h2 style={{ fontSize: '1.8rem', marginBottom: 8 }}>Create Your Account</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Start your AI-powered skin analysis journey</p>
        </div>

        <div className="glass-card fade-in fade-in-1" style={{ padding: '36px' }}>
          {errors.general && (
            <div className="alert-custom alert-error mb-4">
              <i className="bi bi-exclamation-triangle-fill"></i>
              <span>{errors.general}</span>
            </div>
          )}

          <form onSubmit={submit}>
            <div className="row g-3 mb-3">
              <div className="col-6">
                <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' }}>First Name</label>
                <input className="form-control-custom" name="first_name" value={form.first_name} onChange={handle} placeholder="ayyub" required />
                {errors.first_name && <p style={{ color: 'var(--danger)', fontSize: '0.8rem', marginTop: 4 }}>{errors.first_name}</p>}
              </div>
              <div className="col-6">
                <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' }}>Last Name</label>
                <input className="form-control-custom" name="last_name" value={form.last_name} onChange={handle} placeholder="hassan" required />
                {errors.last_name && <p style={{ color: 'var(--danger)', fontSize: '0.8rem', marginTop: 4 }}>{errors.last_name}</p>}
              </div>
            </div>

            <div className="mb-3">
              <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' }}>Username</label>
              <div style={{ position: 'relative' }}>
                <i className="bi bi-at" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}></i>
                <input className="form-control-custom" style={{ paddingLeft: 38 }} name="username" value={form.username} onChange={handle} placeholder="ayyub1122" required />
              </div>
              {errors.username && <p style={{ color: 'var(--danger)', fontSize: '0.8rem', marginTop: 4 }}>{errors.username}</p>}
            </div>

            <div className="mb-3">
              <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' }}>Email Address</label>
              <div style={{ position: 'relative' }}>
                <i className="bi bi-envelope" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}></i>
                <input className="form-control-custom" style={{ paddingLeft: 38 }} type="email" name="email" value={form.email} onChange={handle} placeholder="ayyub@example.com" required />
              </div>
              {errors.email && <p style={{ color: 'var(--danger)', fontSize: '0.8rem', marginTop: 4 }}>{errors.email}</p>}
            </div>

            <div className="mb-3">
              <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <i className="bi bi-lock" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}></i>
                <input className="form-control-custom" style={{ paddingLeft: 38, paddingRight: 46 }}
                  type={showPass ? 'text' : 'password'} name="password" value={form.password} onChange={handle} placeholder="Min. 8 characters" required minLength={8} />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  <i className={`bi bi-eye${showPass ? '-slash' : ''}`}></i>
                </button>
              </div>
              {form.password && (
                <div className="mt-2">
                  <div className="d-flex gap-1 mb-1">
                    {[1,2,3,4].map(i => (
                      <div key={i} style={{ height: 3, flex: 1, borderRadius: 2, background: i <= s ? strColor[s] : 'var(--border)', transition: 'background 0.3s' }}></div>
                    ))}
                  </div>
                  <span style={{ fontSize: '0.78rem', color: strColor[s] }}>{strLabel[s]}</span>
                </div>
              )}
              {errors.password && <p style={{ color: 'var(--danger)', fontSize: '0.8rem', marginTop: 4 }}>{errors.password}</p>}
            </div>

            <div className="mb-4">
              <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' }}>Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <i className="bi bi-lock-fill" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}></i>
                <input className="form-control-custom" style={{ paddingLeft: 38 }}
                  type="password" name="password_confirm" value={form.password_confirm} onChange={handle} placeholder="Repeat password" required />
              </div>
              {form.password_confirm && form.password !== form.password_confirm && (
                <p style={{ color: 'var(--danger)', fontSize: '0.8rem', marginTop: 4 }}>Passwords do not match</p>
              )}
            </div>

            <button type="submit" className="btn-primary-custom w-100" disabled={loading} style={{ justifyContent: 'center', padding: '12px', fontSize: '1rem' }}>
              {loading ? (
                <><span className="spinner-border spinner-border-sm me-2"></span>Creating account...</>
              ) : (
                <><i className="bi bi-person-check"></i>Create Account</>
              )}
            </button>
          </form>

          <div className="text-center mt-4" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign in</Link>
          </div>
        </div>

        <p className="text-center mt-3 fade-in fade-in-2" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          By registering, you agree to our{' '}
          <Link to="/terms" style={{ color: 'var(--primary)' }}>Terms</Link> and{' '}
          <Link to="/privacy" style={{ color: 'var(--primary)' }}>Privacy Policy</Link>.
        </p>
      </div>
    </div>
  );
}
