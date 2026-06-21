import { useEffect } from 'react';

const CONDITION_DETAILS = {
  "Melanoma": {
    color: '#C62828',
    emoji: '⚠️',
    overview: "Melanoma is the most dangerous form of skin cancer, originating from melanocytes — the cells responsible for skin pigmentation. Though less common than other skin cancers, it is the most likely to spread to other parts of the body if not caught early.",
    riskFactors: ["Excessive UV/sun exposure", "Family history of melanoma", "Fair skin, light hair or eyes", "History of sunburns", "Large number of moles", "Weakened immune system"],
    whenToSeek: "Immediately — within days. Do not delay.",
    treatmentOptions: ["Surgical excision", "Immunotherapy", "Targeted therapy", "Radiation therapy", "Chemotherapy"],
    selfCare: ["Apply broad-spectrum SPF 30+ sunscreen daily", "Avoid tanning beds", "Wear protective clothing outdoors", "Perform monthly self skin checks"]
  },
  "Basal Cell Carcinoma": {
    color: '#E65100',
    emoji: '🔶',
    overview: "Basal cell carcinoma (BCC) is the most common form of skin cancer worldwide. It grows slowly and rarely spreads, but can cause significant local damage if left untreated. It typically appears on sun-exposed areas.",
    riskFactors: ["Prolonged sun exposure", "Fair skin", "Previous radiation therapy", "Arsenic exposure", "Immune suppression"],
    whenToSeek: "Within 1–2 weeks.",
    treatmentOptions: ["Mohs surgery", "Excisional surgery", "Cryotherapy", "Topical medications", "Radiation therapy"],
    selfCare: ["Daily sunscreen use", "Regular dermatology check-ups", "Avoid peak sun hours (10am–4pm)", "Wear wide-brimmed hats"]
  },
  "Actinic Keratosis": {
    color: '#1565C0',
    emoji: '🔵',
    overview: "Actinic keratosis is a precancerous skin condition caused by years of UV exposure. It's considered a warning sign — if left untreated, a small percentage can progress to squamous cell carcinoma. Treatment is typically straightforward.",
    riskFactors: ["Chronic sun exposure", "Fair complexion", "Age over 40", "Outdoor occupation", "Weakened immune system"],
    whenToSeek: "Within 4–6 weeks — not urgent but important.",
    treatmentOptions: ["Cryotherapy (liquid nitrogen)", "Topical creams (5-FU, imiquimod)", "Photodynamic therapy", "Chemical peels", "Laser resurfacing"],
    selfCare: ["Rigorous sun protection", "Regular dermatology monitoring", "Avoid tanning"]
  },
  "Benign Keratosis": {
    color: '#00695C',
    emoji: '🟤',
    overview: "Benign keratosis (seborrhoeic keratosis) is a very common, non-cancerous skin growth that typically appears in middle age and older adults. These harmless lesions have a waxy, 'stuck-on' appearance and vary in colour from light tan to black. No treatment is needed unless they cause irritation.",
    riskFactors: ["Age (most common after age 50)", "Sun exposure may trigger new growths", "Genetic predisposition", "Hormone changes in some cases"],
    whenToSeek: "No urgency — only if a growth changes rapidly, bleeds unexpectedly, or is difficult to distinguish from melanoma.",
    treatmentOptions: ["Usually no treatment needed", "Cryotherapy if irritated", "Curettage or laser removal (cosmetic)", "Electrocautery"],
    selfCare: ["No specific prevention required", "Avoid scratching or picking growths", "Monitor for any rapid changes in size or colour"]
  },
  "Dermatofibroma": {
    color: '#2E7D32',
    emoji: '🟢',
    overview: "Dermatofibroma is a common benign (non-cancerous) skin growth composed of fibrous tissue. It's completely harmless and does not turn cancerous. Most people choose to leave them alone unless they cause discomfort.",
    riskFactors: ["Minor skin injuries or insect bites (possible triggers)", "More common in women", "Can occur at any age"],
    whenToSeek: "No urgency — only if it changes, bleeds, or bothers you.",
    treatmentOptions: ["Usually no treatment needed", "Surgical removal (if bothersome)", "Cryotherapy", "Laser treatment"],
    selfCare: ["Monitor for changes in size, color, or texture", "No specific prevention required"]
  },
  "Melanocytic Nevi": {
    color: '#00838F',
    emoji: '🔵',
    overview: "Melanocytic nevi (commonly called moles) are very common benign growths formed by clusters of melanocytes. Most moles are completely harmless throughout a person's life. However, moles should be monitored for changes using the ABCDE method as a small number may develop into melanoma.",
    riskFactors: ["Sun exposure", "Genetics", "Fair skin", "Hormone changes (pregnancy, puberty)"],
    whenToSeek: "Annual check-up recommended. See a doctor promptly if any ABCDE changes occur.",
    treatmentOptions: ["Usually no treatment needed", "Surgical removal if atypical or bothersome", "Regular monitoring"],
    selfCare: ["Monthly self-examination using ABCDE method (Asymmetry, Border, Colour, Diameter, Evolving)", "Annual dermatology visit", "Sun protection to prevent new moles"]
  },
  "Vascular Lesion": {
    color: '#6A1B9A',
    emoji: '🟣',
    overview: "Vascular lesions are abnormalities of blood vessels in the skin. They range from harmless cherry angiomas and spider veins to port wine stains. Most are benign but some may indicate underlying conditions.",
    riskFactors: ["Age (cherry angiomas more common with age)", "Genetics", "Liver disease (spider angiomas)", "Pregnancy-related hormonal changes"],
    whenToSeek: "Consult within a few weeks for evaluation and treatment options.",
    treatmentOptions: ["Laser therapy (most common)", "Sclerotherapy", "Electrocautery", "Observation only (if benign)"],
    selfCare: ["Sun protection to prevent worsening", "Monitor for changes", "Avoid injury to affected areas"]
  },
  "Healthy Skin": {
    color: '#2E7D32',
    emoji: '✅',
    overview: "No common skin disease pattern was detected in this image. Our AI model analysed your skin image against 8 conditions (including 7 diseases from the ISIC 2019 dataset plus healthy skin references) and found no signs of concern.",
    riskFactors: ["No risk factors identified"],
    whenToSeek: "No urgency. See a dermatologist for annual skin checks or if new growths appear.",
    treatmentOptions: ["No treatment needed"],
    selfCare: ["Apply daily SPF 30+ broad-spectrum sunscreen", "Perform monthly self-skin checks using ABCDE method", "Annual dermatology screening if high risk", "Stay hydrated and maintain a healthy diet"]
  }
};

export default function ConditionModal({ condition, onClose }) {
  const info = CONDITION_DETAILS[condition];

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  if (!info) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 9000,
        background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '16px', animation: 'fadeInModal 0.2s ease',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--surface)', borderRadius: 20,
          border: '1px solid var(--border)', boxShadow: 'var(--shadow-lg)',
          maxWidth: 680, width: '100%', maxHeight: '88vh',
          overflowY: 'auto', animation: 'slideUpModal 0.3s ease',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '24px 28px 20px',
          borderBottom: '1px solid var(--border)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
        }}>
          <div>
            <div style={{ fontSize: '1.6rem', marginBottom: 6 }}>{info.emoji}</div>
            <h2 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '1.4rem', margin: 0, color: info.color }}>
              {condition}
            </h2>
            <span style={{
              display: 'inline-block', marginTop: 8, padding: '3px 10px',
              borderRadius: 100, fontSize: '0.75rem', fontWeight: 600,
              background: `${info.color}18`, color: info.color, border: `1px solid ${info.color}40`,
            }}>
              Detailed Condition Info
            </span>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 36, height: 36, borderRadius: '50%',
              background: 'var(--surface-3)', border: 'none',
              color: 'var(--text-secondary)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 16, flexShrink: 0, marginLeft: 16,
            }}
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '24px 28px' }}>
          {/* Overview */}
          <div style={{ marginBottom: 24 }}>
            <h6 style={{ fontFamily: 'Syne', fontWeight: 700, marginBottom: 10, fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>
              Overview
            </h6>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.9rem', margin: 0 }}>
              {info.overview}
            </p>
          </div>

          <div className="row g-4" style={{ marginBottom: 24 }}>
            {/* Risk Factors */}
            <div className="col-md-6">
              <h6 style={{ fontFamily: 'Syne', fontWeight: 700, marginBottom: 10, fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>
                Risk Factors
              </h6>
              <ul style={{ paddingLeft: 18, margin: 0 }}>
                {info.riskFactors.map((r, i) => (
                  <li key={i} style={{ color: 'var(--text-secondary)', fontSize: '0.87rem', marginBottom: 5, lineHeight: 1.5 }}>{r}</li>
                ))}
              </ul>
            </div>

            {/* Treatment */}
            <div className="col-md-6">
              <h6 style={{ fontFamily: 'Syne', fontWeight: 700, marginBottom: 10, fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>
                Treatment Options
              </h6>
              <ul style={{ paddingLeft: 18, margin: 0 }}>
                {info.treatmentOptions.map((t, i) => (
                  <li key={i} style={{ color: 'var(--text-secondary)', fontSize: '0.87rem', marginBottom: 5, lineHeight: 1.5 }}>{t}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* When to seek help */}
          <div style={{ padding: '14px 16px', borderRadius: 10, background: `${info.color}10`, border: `1px solid ${info.color}30`, marginBottom: 20 }}>
            <p style={{ fontSize: '0.78rem', fontWeight: 700, color: info.color, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>
              When to Seek Medical Help
            </p>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
              {info.whenToSeek}
            </p>
          </div>

          {/* Self Care */}
          <div>
            <h6 style={{ fontFamily: 'Syne', fontWeight: 700, marginBottom: 10, fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>
              Self-Care & Prevention
            </h6>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {info.selfCare.map((s, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <i className="bi bi-check2-circle" style={{ color: info.color, fontSize: 15, flexShrink: 0, marginTop: 2 }}></i>
                  <span style={{ fontSize: '0.87rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{s}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Disclaimer */}
          <div style={{ marginTop: 24, padding: '12px 16px', borderRadius: 10, background: 'var(--surface-3)', border: '1px solid var(--border)' }}>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
              <i className="bi bi-info-circle me-1"></i>
              This information is for educational purposes only. It is not a substitute for professional medical advice, diagnosis, or treatment. Always consult a qualified dermatologist or healthcare provider.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
