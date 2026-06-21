function LegalPage({ title, eyebrow, lastUpdated, children }) {
  return (
    <div className="page-section">
      <div className="container-xl">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <span className="section-eyebrow">{eyebrow}</span>
            <h1 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.4rem)', marginBottom: 8 }}>{title}</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 40 }}>
              Last updated: {lastUpdated}
            </p>
            <div className="glass-card" style={{ padding: '40px' }}>
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const sectionStyle = { marginBottom: 28 };
const h4Style = { fontFamily: 'Syne', fontWeight: 700, fontSize: '1.1rem', marginBottom: 10, color: 'var(--text-primary)' };
const pStyle = { color: 'var(--text-secondary)', lineHeight: 1.75, fontSize: '0.92rem', marginBottom: 10 };

export function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" eyebrow="Legal" lastUpdated="February 2026">
      <div style={sectionStyle}>
        <h4 style={h4Style}>1. Information We Collect</h4>
        <p style={pStyle}>We collect information you provide directly when creating an account, including your name, email address, and username. When you use our analysis service, we store uploaded images, analysis results, and usage metadata to provide and improve our services.</p>
      </div>
      <div style={sectionStyle}>
        <h4 style={h4Style}>2. How We Use Your Information</h4>
        <p style={pStyle}>We use collected information to provide skin analysis services, maintain your analysis history, authenticate your account, improve platform performance, and communicate important updates. We never sell your personal data to third parties.</p>
      </div>
      <div style={sectionStyle}>
        <h4 style={h4Style}>3. Image Data</h4>
        <p style={pStyle}>Uploaded skin images are stored securely and associated only with your account. Images are processed for analysis purposes only and are not shared with third parties or used to train AI models without explicit consent.</p>
      </div>
      <div style={sectionStyle}>
        <h4 style={h4Style}>4. Data Security</h4>
        <p style={pStyle}>We implement industry-standard security measures including encryption in transit (TLS) and at rest, access controls, and regular security assessments to protect your personal information.</p>
      </div>
      <div style={sectionStyle}>
        <h4 style={h4Style}>5. Data Retention</h4>
        <p style={pStyle}>Your account data and analysis history are retained as long as your account is active. You may delete individual analyses at any time from your dashboard, or request complete account deletion by contacting our support team.</p>
      </div>
      <div style={sectionStyle}>
        <h4 style={h4Style}>6. Your Rights</h4>
        <p style={pStyle}>Depending on your jurisdiction, you may have rights including access to your data, correction of inaccurate data, deletion of your data, portability of your data, and the right to withdraw consent. Contact us to exercise these rights.</p>
      </div>
      <div style={sectionStyle}>
        <h4 style={h4Style}>7. Contact</h4>
        <p style={pStyle}>For privacy-related inquiries, contact us at privacy@dermaai.com.</p>
      </div>
    </LegalPage>
  );
}

export function TermsPage() {
  return (
    <LegalPage title="Terms & Conditions" eyebrow="Legal" lastUpdated="February 2026">
      <div style={sectionStyle}>
        <h4 style={h4Style}>1. Acceptance of Terms</h4>
        <p style={pStyle}>By accessing or using DermaAI, you agree to be bound by these Terms and Conditions and our Privacy Policy. If you do not agree to these terms, please do not use our services.</p>
      </div>
      <div style={sectionStyle}>
        <h4 style={h4Style}>2. Service Description</h4>
        <p style={pStyle}>DermaAI provides AI-powered skin image analysis for informational and educational purposes. The platform identifies potential skin conditions and provides general information. This service does not constitute medical advice, diagnosis, or treatment.</p>
      </div>
      <div style={sectionStyle}>
        <h4 style={h4Style}>3. Acceptable Use</h4>
        <p style={pStyle}>You agree to use DermaAI only for lawful purposes and in accordance with these Terms. You may not upload images that contain content other than skin images relevant to analysis, attempt to reverse-engineer our AI system, or use the platform for any fraudulent or harmful purpose.</p>
      </div>
      <div style={sectionStyle}>
        <h4 style={h4Style}>4. Account Responsibility</h4>
        <p style={pStyle}>You are responsible for maintaining the confidentiality of your account credentials. You agree to notify us immediately of any unauthorized access to your account. You are responsible for all activity that occurs under your account.</p>
      </div>
      <div style={sectionStyle}>
        <h4 style={h4Style}>5. Limitation of Liability</h4>
        <p style={pStyle}>DermaAI shall not be liable for any direct, indirect, incidental, or consequential damages arising from your use of the platform, including reliance on AI-generated analysis results. Our service is provided "as is" without warranties of any kind.</p>
      </div>
      <div style={sectionStyle}>
        <h4 style={h4Style}>6. Modifications</h4>
        <p style={pStyle}>We reserve the right to modify these terms at any time. Continued use of the platform following notification of changes constitutes acceptance of the updated terms.</p>
      </div>
    </LegalPage>
  );
}

export function DisclaimerPage() {
  return (
    <LegalPage title="Medical Disclaimer" eyebrow="Important Notice" lastUpdated="February 2026">
      <div style={{ padding: '20px', borderRadius: 12, background: 'rgba(230,81,0,0.08)', border: '1px solid rgba(230,81,0,0.2)', marginBottom: 28 }}>
        <div className="d-flex gap-3">
          <i className="bi bi-exclamation-triangle-fill" style={{ color: 'var(--warning)', fontSize: 24, flexShrink: 0 }}></i>
          <p style={{ color: 'var(--text-primary)', fontWeight: 600, margin: 0, lineHeight: 1.65 }}>
            DermaAI does not provide medical diagnoses. The information provided is for educational purposes only and should not be used as a substitute for professional medical advice.
          </p>
        </div>
      </div>

      <div style={sectionStyle}>
        <h4 style={h4Style}>Not Medical Advice</h4>
        <p style={pStyle}>The analysis, information, and content provided by DermaAI is strictly for informational and educational purposes. Nothing on this platform constitutes medical advice, professional diagnosis, or recommended treatment. Always consult a qualified healthcare professional about any medical concerns.</p>
      </div>
      <div style={sectionStyle}>
        <h4 style={h4Style}>AI Limitations</h4>
        <p style={pStyle}>Our AI system, while sophisticated, has inherent limitations. It may not detect all conditions, may misclassify conditions, and is not a substitute for trained dermatological examination. Results should always be interpreted alongside professional evaluation.</p>
      </div>
      <div style={sectionStyle}>
        <h4 style={h4Style}>Professional Consultation Required</h4>
        <p style={pStyle}>Any skin condition that concerns you — regardless of what our AI indicates — should be evaluated by a licensed dermatologist or healthcare provider. Early professional evaluation is critical for accurate diagnosis and timely treatment.</p>
      </div>
      <div style={sectionStyle}>
        <h4 style={h4Style}>No Liability</h4>
        <p style={pStyle}>DermaAI and its developers accept no liability for medical decisions made based on AI-generated analysis results. Use of this platform is entirely at your own discretion and risk.</p>
      </div>
      <div style={sectionStyle}>
        <h4 style={h4Style}>Emergency Situations</h4>
        <p style={pStyle}>If you are experiencing a medical emergency, do not use DermaAI. Contact emergency services (such as 911 in the United States, 999 in the UK, or your local emergency number) immediately.</p>
      </div>
    </LegalPage>
  );
}
