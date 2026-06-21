import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import api from '../api/axios';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const { addToast } = useToast();
  const [tab, setTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    username: user?.username || '',
  });
  const [pwForm, setPwForm] = useState({ old_password: '', new_password: '', confirm_password: '' });
  const [pwLoading, setPwLoading] = useState(false);
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const handleProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.put('/api/profile/', form);
      updateUser(data);
      addToast('Profile updated successfully!', 'success');
    } catch (err) {
      addToast(err.response?.data?.detail || 'Failed to update profile.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePassword = async (e) => {
    e.preventDefault();
    if (pwForm.new_password !== pwForm.confirm_password) {
      addToast('New passwords do not match.', 'error');
      return;
    }
    if (pwForm.new_password.length < 8) {
      addToast('Password must be at least 8 characters.', 'error');
      return;
    }
    setPwLoading(true);
    try {
      await api.post('/api/change-password/', {
        old_password: pwForm.old_password,
        new_password: pwForm.new_password,
      });
      addToast('Password changed successfully!', 'success');
      setPwForm({ old_password: '', new_password: '', confirm_password: '' });
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to change password. Check your current password.', 'error');
    } finally {
      setPwLoading(false);
    }
  };

  const inputStyle = { marginBottom: 16 };
  const labelStyle = { display: 'block', fontSize: '0.88rem', fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' };

  return (
    <div style={{ minHeight: 'calc(100vh - var(--navbar-h))', padding: '40px 0 60px' }}>
      <div className="container-xl">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            {/* Header */}
            <div className="d-flex align-items-center gap-4 mb-5 fade-in">
              <div style={{
                width: 72, height: 72, borderRadius: 20,
                background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 8px 24px rgba(21,101,192,0.3)', flexShrink: 0
              }}>
                <span style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '1.8rem', color: 'white' }}>
                  {(user?.first_name?.[0] || user?.username?.[0] || 'U').toUpperCase()}
                </span>
              </div>
              <div>
                <h1 style={{ fontFamily: 'Syne', fontSize: '1.8rem', marginBottom: 4 }}>
                  {user?.first_name} {user?.last_name}
                </h1>
                <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.92rem' }}>
                  @{user?.username} · {user?.email}
                </p>
              </div>
            </div>

            {/* Tabs */}
            <div className="d-flex gap-2 mb-4 fade-in fade-in-1">
              {[['profile', 'person', 'Edit Profile'], ['password', 'lock', 'Change Password']].map(([key, icon, label]) => (
                <button key={key} onClick={() => setTab(key)} style={{
                  padding: '9px 20px', borderRadius: 10, cursor: 'pointer', border: 'none',
                  background: tab === key ? 'var(--primary)' : 'var(--surface)',
                  color: tab === key ? 'white' : 'var(--text-secondary)',
                  fontFamily: 'DM Sans', fontWeight: 600, fontSize: '0.9rem',
                  display: 'flex', alignItems: 'center', gap: 7,
                  boxShadow: tab === key ? '0 4px 14px rgba(21,101,192,0.3)' : 'var(--shadow-sm)',
                  transition: 'var(--transition)'
                }}>
                  <i className={`bi bi-${icon}`}></i>{label}
                </button>
              ))}
            </div>

            {/* Profile form */}
            {tab === 'profile' && (
              <div className="glass-card fade-in" style={{ padding: '36px' }}>
                <h4 style={{ fontFamily: 'Syne', fontWeight: 700, marginBottom: 24 }}>Personal Information</h4>
                <form onSubmit={handleProfile}>
                  <div className="row g-3">
                    <div className="col-md-6" style={inputStyle}>
                      <label style={labelStyle}>First Name</label>
                      <input className="form-control-custom" value={form.first_name}
                        onChange={e => setForm(f => ({ ...f, first_name: e.target.value }))}
                        placeholder="First name" />
                    </div>
                    <div className="col-md-6" style={inputStyle}>
                      <label style={labelStyle}>Last Name</label>
                      <input className="form-control-custom" value={form.last_name}
                        onChange={e => setForm(f => ({ ...f, last_name: e.target.value }))}
                        placeholder="Last name" />
                    </div>
                  </div>
                  <div style={inputStyle}>
                    <label style={labelStyle}>Username</label>
                    <div style={{ position: 'relative' }}>
                      <i className="bi bi-at" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}></i>
                      <input className="form-control-custom" style={{ paddingLeft: 36 }} value={form.username}
                        onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                        placeholder="Username" />
                    </div>
                  </div>
                  <div style={inputStyle}>
                    <label style={labelStyle}>Email Address</label>
                    <div style={{ position: 'relative' }}>
                      <i className="bi bi-envelope" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}></i>
                      <input className="form-control-custom" style={{ paddingLeft: 36 }} type="email" value={form.email}
                        onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                        placeholder="Email address" />
                    </div>
                  </div>
                  <button type="submit" className="btn-primary-custom" disabled={loading} style={{ padding: '11px 28px' }}>
                    {loading ? <><span className="spinner-border spinner-border-sm"></span> Saving...</> : <><i className="bi bi-check2-circle"></i> Save Changes</>}
                  </button>
                </form>
              </div>
            )}

            {/* Password form */}
            {tab === 'password' && (
              <div className="glass-card fade-in" style={{ padding: '36px' }}>
                <h4 style={{ fontFamily: 'Syne', fontWeight: 700, marginBottom: 8 }}>Change Password</h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 24 }}>
                  Choose a strong password with at least 8 characters.
                </p>
                <form onSubmit={handlePassword}>
                  {[
                    { key: 'old_password', label: 'Current Password', show: showOld, toggle: setShowOld },
                    { key: 'new_password', label: 'New Password', show: showNew, toggle: setShowNew },
                    { key: 'confirm_password', label: 'Confirm New Password', show: showNew, toggle: setShowNew },
                  ].map(field => (
                    <div key={field.key} style={inputStyle}>
                      <label style={labelStyle}>{field.label}</label>
                      <div style={{ position: 'relative' }}>
                        <i className="bi bi-lock" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}></i>
                        <input
                          className="form-control-custom"
                          style={{ paddingLeft: 38, paddingRight: 44 }}
                          type={field.show ? 'text' : 'password'}
                          value={pwForm[field.key]}
                          onChange={e => setPwForm(f => ({ ...f, [field.key]: e.target.value }))}
                          placeholder="••••••••"
                          required
                        />
                        <button type="button" onClick={() => field.toggle(v => !v)}
                          style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                          <i className={`bi bi-eye${field.show ? '-slash' : ''}`}></i>
                        </button>
                      </div>
                    </div>
                  ))}
                  <button type="submit" className="btn-primary-custom" disabled={pwLoading} style={{ padding: '11px 28px' }}>
                    {pwLoading ? <><span className="spinner-border spinner-border-sm"></span> Updating...</> : <><i className="bi bi-shield-lock"></i> Update Password</>}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
