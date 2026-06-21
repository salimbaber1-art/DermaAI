import { useState } from 'react';
import api from '../api/axios';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/api/contact/', form);
      setSuccess(true);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch {
      setError('Message could not be sent. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-section">
      <div className="container-xl">
        <div className="row g-5">
          <div className="col-lg-5">
            <span className="section-eyebrow fade-in">Get In Touch</span>
            <h2 className="fade-in fade-in-1" style={{ fontSize: 'clamp(1.8rem, 3vw, 2.4rem)', marginBottom: 16 }}>
              Contact Our Team
            </h2>
            <p className="fade-in fade-in-2" style={{ color: 'var(--text-secondary)', lineHeight: 1.75, marginBottom: 36 }}>
              Have a question about DermaAI, need technical support, or want to discuss a partnership? We're here to help.
            </p>

            <div className="d-flex flex-column gap-3 fade-in fade-in-3">
              {[
                { icon: 'envelope-at', label: 'Email Support', value: 'support@dermaai.com' },
                { icon: 'clock', label: 'Response Time', value: 'Within 24-48 hours' },
                { icon: 'globe', label: 'Coverage', value: 'Worldwide, English & Arabic' },
                { icon: 'shield-check', label: 'Privacy', value: 'Your message is confidential' },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 10, flexShrink: 0,
                    background: 'var(--surface-3)', border: '1px solid var(--border)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <i className={`bi bi-${item.icon}`} style={{ color: 'var(--primary)', fontSize: 16 }}></i>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: 2 }}>{item.label}</div>
                    <div style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>{item.value}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 p-4 fade-in fade-in-4" style={{ borderRadius: 12, background: 'rgba(21,101,192,0.06)', border: '1px solid var(--border)' }}>
              <div className="d-flex gap-3">
                <i className="bi bi-heart-pulse" style={{ color: 'var(--danger)', fontSize: 20, flexShrink: 0, marginTop: 2 }}></i>
                <div>
                  <p style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 6 }}>Medical Emergency?</p>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.6, margin: 0 }}>
                    DermaAI is not a medical emergency service. If you believe you have a serious medical condition, please contact your local emergency services or visit the nearest hospital immediately.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-7 fade-in fade-in-2">
            <div className="glass-card" style={{ padding: '36px' }}>
              <h4 style={{ fontFamily: 'Syne', fontWeight: 700, marginBottom: 24 }}>Send Us a Message</h4>

              {success && (
                <div className="alert-custom alert-success mb-4">
                  <i className="bi bi-check-circle-fill"></i>
                  <span>Message sent! We'll get back to you within 24-48 hours.</span>
                </div>
              )}

              {error && (
                <div className="alert-custom alert-error mb-4">
                  <i className="bi bi-exclamation-triangle-fill"></i>
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={submit}>
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' }}>Full Name</label>
                    <input className="form-control-custom" name="name" value={form.name} onChange={handle} placeholder="ayyub hassan" required />
                  </div>
                  <div className="col-md-6">
                    <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' }}>Email Address</label>
                    <input className="form-control-custom" type="email" name="email" value={form.email} onChange={handle} placeholder="ayyub@example.com" required />
                  </div>
                </div>

                <div className="mb-3">
                  <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' }}>Subject</label>
                  <select className="form-control-custom" name="subject" value={form.subject} onChange={handle} required>
                    <option value="">Select a topic...</option>
                    <option>Technical Support</option>
                    <option>Account Issue</option>
                    <option>Feature Request</option>
                    <option>Partnership Inquiry</option>
                    <option>Privacy Concern</option>
                    <option>General Question</option>
                  </select>
                </div>

                <div className="mb-4">
                  <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' }}>Message</label>
                  <textarea className="form-control-custom" name="message" value={form.message} onChange={handle} placeholder="Describe your question or concern in detail..." rows={5} required style={{ resize: 'vertical' }} />
                </div>

                <button type="submit" className="btn-primary-custom w-100" disabled={loading} style={{ justifyContent: 'center', padding: '13px', fontSize: '1rem' }}>
                  {loading ? (
                    <><span className="spinner-border spinner-border-sm"></span> Sending...</>
                  ) : (
                    <><i className="bi bi-send"></i> Send Message</>
                  )}
                </button>

                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: 12 }}>
                  <i className="bi bi-shield-lock me-1"></i>
                  Your message is encrypted and kept private.
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
