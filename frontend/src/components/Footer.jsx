import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container-xl">
        <div className="row g-4 mb-5">
          <div className="col-lg-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <div style={{
                width: 36, height: 36, borderRadius: 9,
                background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <i className="bi bi-activity text-white" style={{ fontSize: 16 }}></i>
              </div>
              <span style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '1.1rem', color: 'var(--primary)' }}>
                Derma<span style={{ color: 'var(--accent)' }}>AI</span>
              </span>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7, maxWidth: 300 }}>
              Advanced AI-powered dermatological analysis to help you understand skin conditions better.
              Always consult a licensed dermatologist for medical decisions.
            </p>
          </div>

          <div className="col-6 col-lg-2">
            <h6 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '0.85rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 14 }}>Platform</h6>
            <div className="d-flex flex-column gap-2">
              {[['/', 'Home'], ['/about', 'About'], ['/contact', 'Contact']].map(([to, label]) => (
                <Link key={to} to={to} style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{label}</Link>
              ))}
            </div>
          </div>

          <div className="col-6 col-lg-2">
            <h6 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '0.85rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 14 }}>Legal</h6>
            <div className="d-flex flex-column gap-2">
              {[['/privacy', 'Privacy Policy'], ['/terms', 'Terms & Conditions'], ['/disclaimer', 'Medical Disclaimer']].map(([to, label]) => (
                <Link key={to} to={to} style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{label}</Link>
              ))}
            </div>
          </div>

          <div className="col-lg-4">
            <h6 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '0.85rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 14 }}>Important Notice</h6>
            <div style={{
              padding: '14px 16px', borderRadius: 10,
              background: 'rgba(21,101,192,0.06)',
              border: '1px solid var(--border)',
              fontSize: '0.82rem',
              color: 'var(--text-secondary)',
              lineHeight: 1.6,
              display: 'flex', gap: 10
            }}>
              <i className="bi bi-shield-exclamation" style={{ color: 'var(--warning)', flexShrink: 0, marginTop: 2 }}></i>
              <span>This platform provides AI-assisted analysis for informational purposes only. It does not constitute medical diagnosis or advice. Always consult a qualified healthcare professional.</span>
            </div>
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 24, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            © {new Date().getFullYear()} DermaAI. All rights reserved.
          </span>
          <div className="d-flex align-items-center gap-3">
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              <i className="bi bi-shield-check" style={{ color: 'var(--success)' }}></i>
              HIPAA-Conscious Design
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              <i className="bi bi-lock-fill" style={{ color: 'var(--primary)' }}></i>
              Secure & Encrypted
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
