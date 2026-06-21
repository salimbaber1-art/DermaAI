import { Link } from 'react-router-dom';

const TEAM_VALUES = [
  { icon: 'shield-plus', title: 'Patient Safety First', desc: 'Every feature is designed with user safety as the highest priority. Our platform is a support tool, not a replacement for qualified medical care.' },
  { icon: 'eye', title: 'Transparency', desc: 'We clearly communicate confidence levels and limitations. You always know what the AI is uncertain about, so you can make informed decisions.' },
  { icon: 'lock', title: 'Privacy by Design', desc: 'Data minimization, encryption at rest and in transit, and strict access controls are built into every layer of the platform.' },
  { icon: 'graph-up-arrow', title: 'Continuous Improvement', desc: 'Our AI system is regularly evaluated and refined to maintain high performance across diverse skin types, tones, and conditions.' },
];

export default function About() {
  return (
    <div>
      {/* Hero */}
      <section className="page-section" style={{ paddingBottom: 60 }}>
        <div className="container-xl">
          <div className="row justify-content-center text-center">
            <div className="col-lg-7">
              <span className="section-eyebrow fade-in">Our Mission</span>
              <h1 className="fade-in fade-in-1" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', marginBottom: 20 }}>
                AI-Assisted Dermatology,
                <br />
                <span style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  Built Responsibly
                </span>
              </h1>
              <p className="fade-in fade-in-2" style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', lineHeight: 1.7, marginBottom: 32 }}>
                DermaAI is an intelligent skin analysis platform that uses advanced artificial intelligence to help individuals better understand potential skin conditions — empowering earlier, more informed conversations with healthcare professionals.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* What we do */}
      <section className="page-section" style={{ background: 'var(--surface)', paddingTop: 60 }}>
        <div className="container-xl">
          <div className="row g-5 align-items-center">
            <div className="col-lg-6">
              <span className="section-eyebrow">What We Do</span>
              <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', marginBottom: 20 }}>
                Bridging the Gap Between Concern and Care
              </h2>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75, marginBottom: 18 }}>
                Millions of people notice unusual or changing features on their skin every year, but delay seeking professional evaluation due to uncertainty about severity, cost, or access. DermaAI provides a fast, accessible first step.
              </p>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75, marginBottom: 18 }}>
                By uploading a photograph, users receive an AI-generated assessment that identifies potential skin conditions along with relevant educational information. This is not a diagnosis — but it is a meaningful step toward understanding.
              </p>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75 }}>
                Our platform has been developed with medical accuracy, user privacy, and ethical responsibility as core design principles.
              </p>
            </div>
            <div className="col-lg-6">
              <div className="row g-3">
                {[
                  { icon: 'cpu', stat: 'Deep Learning', sub: 'Advanced neural network technology' },
                  { icon: 'collection', stat: '8 Conditions', sub: 'Analyzed and classified' },
                  { icon: 'clock', stat: 'Seconds', sub: 'Average analysis time' },
                  { icon: 'globe', stat: 'Accessible', sub: 'Web and mobile compatible' },
                ].map((item, i) => (
                  <div key={i} className="col-6">
                    <div className="glass-card" style={{ padding: '24px', textAlign: 'center' }}>
                      <i className={`bi bi-${item.icon}`} style={{ fontSize: 28, color: 'var(--primary)', display: 'block', marginBottom: 10 }}></i>
                      <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '1.2rem', color: 'var(--text-primary)', marginBottom: 4 }}>{item.stat}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="page-section">
        <div className="container-xl">
          <div className="text-center mb-5">
            <span className="section-eyebrow">Our Principles</span>
            <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)' }}>Built on Trust</h2>
          </div>
          <div className="row g-4">
            {TEAM_VALUES.map((v, i) => (
              <div key={i} className="col-md-6">
                <div className="glass-card h-100" style={{ padding: '28px', display: 'flex', gap: 18 }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                    background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <i className={`bi bi-${v.icon} text-white`} style={{ fontSize: 18 }}></i>
                  </div>
                  <div>
                    <h5 style={{ fontFamily: 'Syne', fontWeight: 700, marginBottom: 8 }}>{v.title}</h5>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.65, margin: 0 }}>{v.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Important notice */}
      <section className="page-section" style={{ background: 'var(--surface)', paddingTop: 40 }}>
        <div className="container-xl">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div style={{
                padding: '32px', borderRadius: 16,
                background: 'linear-gradient(135deg, rgba(21,101,192,0.05) 0%, rgba(0,172,193,0.05) 100%)',
                border: '1px solid var(--border)'
              }}>
                <div className="d-flex gap-3 mb-3">
                  <i className="bi bi-info-circle-fill" style={{ fontSize: 24, color: 'var(--primary)', flexShrink: 0, marginTop: 2 }}></i>
                  <h4 style={{ fontFamily: 'Syne', fontWeight: 700 }}>Important Medical Notice</h4>
                </div>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75, marginBottom: 16 }}>
                  DermaAI is an educational and informational tool. The analysis provided by our AI system is not a clinical diagnosis and should never be used as the sole basis for medical decisions.
                </p>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75, marginBottom: 20 }}>
                  If you have concerns about your skin health, please consult a board-certified dermatologist or qualified healthcare provider. Timely professional evaluation is essential for accurate diagnosis and appropriate treatment.
                </p>
                <Link to="/disclaimer" className="btn-outline-custom" style={{ fontSize: '0.9rem' }}>
                  <i className="bi bi-file-text"></i>
                  Read Full Disclaimer
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
