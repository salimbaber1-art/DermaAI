import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  { icon: 'cpu', title: 'Advanced AI Analysis', desc: 'Our deep learning model analyzes skin images with clinical-grade precision, identifying potential conditions instantly.' },
  { icon: 'shield-check', title: 'Privacy First', desc: 'Your images and data are handled with strict confidentiality. Secure encrypted storage and HIPAA-conscious design.' },
  { icon: 'file-earmark-medical', title: 'Detailed Reports', desc: 'Download comprehensive PDF reports with condition details, symptoms, and recommended next steps.' },
  { icon: 'clock-history', title: 'Analysis History', desc: 'Access your full analysis history, track changes over time, and manage all your records in one place.' },
  { icon: 'bar-chart-line', title: 'Confidence Metrics', desc: 'Visual probability charts show confidence levels across multiple conditions for transparent, informed decisions.' },
  { icon: 'person-check', title: 'Expert-Guided Actions', desc: 'Each result includes medically-informed recommendations curated to guide your next steps appropriately.' },
];

const STATS = [
  { value: '8+', label: 'Skin Conditions' },
  { value: '224×', label: 'Image Resolution' },
  { value: '<3s', label: 'Analysis Time' },
  { value: '100%', label: 'Private & Secure' },
];

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div>
      {/* Hero */}
      <section style={{ padding: '90px 0 80px', position: 'relative', overflow: 'hidden' }}>
        <div className="container-xl">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <span className="section-eyebrow fade-in">
                <i className="bi bi-stars me-1"></i>
                AI-Powered Dermatology Assistance
              </span>
              <h1 className="fade-in fade-in-1" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.5rem)', lineHeight: 1.1, marginBottom: 24 }}>
                Intelligent Skin
                <br />
                <span style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  Analysis Platform
                </span>
              </h1>
              <p className="fade-in fade-in-2" style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 36, maxWidth: 480 }}>
                Upload a skin image and receive an instant, AI-powered analysis with detailed condition information, confidence scores, and expert-guided recommendations.
              </p>
              <div className="d-flex flex-wrap gap-3 fade-in fade-in-3">
                <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn-primary-custom" style={{ fontSize: '1rem', padding: '12px 28px' }}>
                  <i className="bi bi-camera"></i>
                  Analyze Your Skin
                </Link>
                <Link to="/about" className="btn-outline-custom" style={{ fontSize: '1rem', padding: '12px 28px' }}>
                  <i className="bi bi-info-circle"></i>
                  Learn More
                </Link>
              </div>

              {/* Trust badges */}
              <div className="d-flex flex-wrap gap-3 mt-4 fade-in fade-in-4">
                {[
                  { icon: 'shield-lock', text: 'Encrypted & Secure' },
                  { icon: 'person-x', text: 'No Ads, No Tracking' },
                  { icon: 'heart-pulse', text: 'Clinical Grade AI' },
                ].map(b => (
                  <span key={b.text} style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500
                  }}>
                    <i className={`bi bi-${b.icon}`} style={{ color: 'var(--primary)' }}></i>
                    {b.text}
                  </span>
                ))}
              </div>
            </div>

            {/* Hero visual */}
            <div className="col-lg-6 fade-in fade-in-2">
              <div style={{ position: 'relative', maxWidth: 460, margin: '0 auto' }}>
                {/* Main card */}
                <div className="glass-card" style={{ padding: '28px', position: 'relative', zIndex: 2 }}>
                  {/* Fake image placeholder */}
                  <div style={{
                    height: 200, borderRadius: 12,
                    background: 'linear-gradient(135deg, var(--surface-3) 0%, var(--surface-2) 100%)',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    gap: 12, border: '2.5px dashed var(--border)', marginBottom: 20
                  }}>
                    <div style={{ width: 52, height: 52, borderRadius: 14, background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <i className="bi bi-camera text-white" style={{ fontSize: 22 }}></i>
                    </div>
                    <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)', fontWeight: 500 }}>Drop skin image here</span>
                  </div>

                  {/* Mock result */}
                  <div style={{ padding: '14px 16px', borderRadius: 10, background: 'var(--surface-3)', marginBottom: 12, border: '1px solid var(--border)' }}>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>Benign Nevus</span>
                      <span className="badge-custom badge-success"><i className="bi bi-check-circle-fill"></i> Low Risk</span>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <div className="confidence-bar-wrap flex-grow-1">
                        <div className="confidence-bar-fill" style={{ width: '94%' }}></div>
                      </div>
                      <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)' }}>94.2%</span>
                    </div>
                  </div>

                  {/* Mini chart bars */}
                  <div className="d-flex align-items-end gap-1" style={{ height: 50, padding: '0 4px' }}>
                    {[94, 3, 1.5, 0.8, 0.5, 0.2].map((h, i) => (
                      <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                        <div style={{
                          width: '100%',
                          background: i === 0 ? 'linear-gradient(to top, var(--primary), var(--accent))' : 'var(--border)',
                          borderRadius: '3px 3px 0 0',
                          minHeight: 4, maxHeight: 40,
                          height: `${Math.max(4, h * 0.42)}px`
                        }}></div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Floating badge 1 */}
                <div style={{
                  position: 'absolute', top: -16, right: -16, zIndex: 3,
                  padding: '10px 16px', borderRadius: 12,
                  background: 'var(--surface)', boxShadow: 'var(--shadow-lg)',
                  border: '1px solid var(--border)',
                  display: 'flex', alignItems: 'center', gap: 8,
                  fontSize: '0.82rem', fontWeight: 600
                }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--success)', animation: 'pulse-anim 2s infinite' }}></div>
                  <span style={{ color: 'var(--text-secondary)' }}>Analysis Complete</span>
                </div>

                {/* Floating badge 2 */}
                <div style={{
                  position: 'absolute', bottom: -16, left: -16, zIndex: 3,
                  padding: '10px 16px', borderRadius: 12,
                  background: 'var(--surface)', boxShadow: 'var(--shadow-lg)',
                  border: '1px solid var(--border)',
                  display: 'flex', alignItems: 'center', gap: 8,
                  fontSize: '0.82rem'
                }}>
                  <i className="bi bi-lock-fill" style={{ color: 'var(--primary)' }}></i>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>256-bit Encrypted</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section style={{ padding: '32px 0', background: 'var(--surface)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container-xl">
          <div className="row g-4">
            {STATS.map((s, i) => (
              <div key={i} className="col-6 col-md-3 text-center">
                <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '2rem', color: 'var(--primary)', lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 4 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="page-section">
        <div className="container-xl">
          <div className="text-center mb-5">
            <span className="section-eyebrow">What We Offer</span>
            <h2 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)' }}>Built for Clinical Precision</h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: 520, margin: '12px auto 0', lineHeight: 1.7 }}>
              Every feature is designed to assist — not replace — professional dermatological care.
            </p>
          </div>
          <div className="row g-4">
            {FEATURES.map((f, i) => (
              <div key={i} className="col-md-6 col-lg-4">
                <div className="glass-card h-100" style={{ padding: '28px' }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: 12, marginBottom: 18,
                    background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 4px 12px rgba(21,101,192,0.25)'
                  }}>
                    <i className={`bi bi-${f.icon} text-white`} style={{ fontSize: 20 }}></i>
                  </div>
                  <h5 style={{ fontFamily: 'Syne', fontWeight: 700, marginBottom: 10 }}>{f.title}</h5>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.65, margin: 0 }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="page-section" style={{ background: 'var(--surface)' }}>
        <div className="container-xl">
          <div className="text-center mb-5">
            <span className="section-eyebrow">Simple Process</span>
            <h2 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)' }}>How It Works</h2>
          </div>
          <div className="row g-4 justify-content-center">
            {[
              { step: '01', icon: 'person-plus', title: 'Create Account', desc: 'Register securely in seconds. Your data is private and encrypted.' },
              { step: '02', icon: 'cloud-upload', title: 'Upload Image', desc: 'Drag and drop a clear image of the skin area you want analyzed.' },
              { step: '03', icon: 'cpu', title: 'AI Analysis', desc: 'Our model processes the image and identifies potential conditions in seconds.' },
              { step: '04', icon: 'file-earmark-text', title: 'Get Report', desc: 'Review detailed results and download a professional PDF medical report.' },
            ].map((item, i) => (
              <div key={i} className="col-sm-6 col-lg-3">
                <div className="text-center" style={{ padding: '24px 16px' }}>
                  <div style={{
                    width: 64, height: 64, borderRadius: 18, margin: '0 auto 16px',
                    background: 'linear-gradient(135deg, var(--surface-3) 0%, var(--border) 100%)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    position: 'relative',
                    border: '2px solid var(--border)'
                  }}>
                    <i className={`bi bi-${item.icon}`} style={{ fontSize: 24, color: 'var(--primary)' }}></i>
                    <span style={{
                      position: 'absolute', top: -10, right: -10,
                      width: 24, height: 24, borderRadius: '50%',
                      background: 'var(--primary)', color: 'white',
                      fontSize: '0.68rem', fontWeight: 800,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: 'Syne'
                    }}>{i + 1}</span>
                  </div>
                  <h5 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '1rem', marginBottom: 8 }}>{item.title}</h5>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6, margin: 0 }}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="page-section">
        <div className="container-xl">
          <div className="glass-card text-center" style={{ padding: '64px 32px' }}>
            <span className="section-eyebrow">Get Started Today</span>
            <h2 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.4rem)', marginBottom: 16 }}>
              Ready to Analyze Your Skin?
            </h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: 460, margin: '0 auto 32px', lineHeight: 1.7 }}>
              Join thousands of users who use DermaAI as a first step toward understanding their skin health.
            </p>
            <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn-primary-custom" style={{ fontSize: '1.05rem', padding: '14px 36px' }}>
              <i className="bi bi-arrow-right-circle"></i>
              {isAuthenticated ? 'Go to Dashboard' : 'Create Free Account'}
            </Link>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 16 }}>
              <i className="bi bi-shield-check me-1"></i>
              Not a substitute for professional medical advice. Always consult a dermatologist.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
