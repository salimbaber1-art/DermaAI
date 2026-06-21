import { useState, useCallback, useEffect, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  BarElement, Title, Tooltip, Legend
} from 'chart.js';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../components/Toast';
import ConditionModal from '../components/ConditionModal';
import { TableRowSkeleton } from '../components/Skeleton';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

// ── Severity config ────────────────────────────────────────────────────────
const SEVERITY_CONFIG = {
  high:    { badge: 'badge-danger',  icon: 'exclamation-triangle-fill', label: 'High Risk — Urgent Attention Needed' },
  medium:  { badge: 'badge-warning', icon: 'exclamation-circle-fill',   label: 'Moderate — Consult Soon' },
  low:     { badge: 'badge-success', icon: 'check-circle-fill',         label: 'Low Risk — Monitor & Follow Up' },
  none:    { badge: 'badge-success', icon: 'check-circle-fill',         label: 'No Disease Detected' },
  unknown: { badge: 'badge-primary', icon: 'info-circle-fill',          label: 'Consult a Dermatologist' },
};

// ── Confidence level styling ───────────────────────────────────────────────
const CONFIDENCE_STYLE = {
  high:   { color: 'var(--primary)',  barColor: undefined,                                          label: 'High Confidence' },
  medium: { color: 'var(--warning)',  barColor: 'linear-gradient(90deg, #F57C00 0%, #E65100 100%)', label: 'Moderate Confidence' },
  low:    { color: 'var(--danger)',   barColor: 'linear-gradient(90deg, #C62828 0%, #B71C1C 100%)', label: 'Low Confidence' },
};

// ── Image zoom modal ───────────────────────────────────────────────────────
function ImageZoomModal({ src, onClose }) {
  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      style={{ position: 'fixed', inset: 0, zIndex: 9500, background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, animation: 'fadeInModal 0.2s ease', cursor: 'zoom-out' }}
    >
      <img src={src} alt="Zoomed" style={{ maxWidth: '90vw', maxHeight: '88vh', borderRadius: 16, boxShadow: '0 24px 80px rgba(0,0,0,0.5)', animation: 'slideUpModal 0.3s ease', objectFit: 'contain' }} />
      <button onClick={onClose} style={{ position: 'fixed', top: 20, right: 20, width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', border: 'none', color: 'white', cursor: 'pointer', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <i className="bi bi-x-lg"></i>
      </button>
    </div>
  );
}

// ── Healthy skin result card ───────────────────────────────────────────────
function HealthyResult({ result, onDownload, downloading }) {
  const [zoomedImg, setZoomedImg] = useState(null);

  return (
    <div className="fade-in">
      {/* Green healthy banner */}
      <div style={{ padding: '18px 22px', borderRadius: 12, background: 'rgba(46,125,50,0.10)', border: '1.5px solid rgba(46,125,50,0.35)', display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 20 }}>
        <i className="bi bi-shield-check-fill" style={{ color: '#2E7D32', fontSize: 26, flexShrink: 0 }}></i>
        <div>
          <p style={{ fontWeight: 800, fontSize: '1rem', marginBottom: 4, color: '#2E7D32' }}>No Skin Disease Detected</p>
          <p style={{ fontSize: '0.87rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>
            {result.warning || 'Your skin appears healthy. No common skin disease pattern was found in this image.'}
          </p>
        </div>
      </div>

      <div className="glass-card mb-4" style={{ padding: '28px' }}>
        <div className="row g-4 align-items-center">
          {result.image_url && (
            <div className="col-md-4">
              <div className="img-zoom-wrap" onClick={() => setZoomedImg(result.image_url)} title="Click to enlarge">
                <img src={result.image_url} alt="Analyzed skin" style={{ width: '100%', borderRadius: 12, objectFit: 'cover', maxHeight: 220, border: '1px solid var(--border)', display: 'block' }} />
                <div style={{ position: 'absolute', bottom: 8, right: 8, padding: '4px 8px', borderRadius: 6, background: 'rgba(0,0,0,0.55)', color: 'white', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 4, backdropFilter: 'blur(4px)' }}>
                  <i className="bi bi-zoom-in"></i> Zoom
                </div>
              </div>
            </div>
          )}
          <div className={result.image_url ? 'col-md-8' : 'col-12'}>
            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              <span className="badge-custom badge-success"><i className="bi bi-check-circle-fill"></i>No Disease Detected</span>
            </div>
            <h3 style={{ fontFamily: 'Syne', fontSize: '1.6rem', margin: '0 0 4px' }}>Healthy Skin</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 20 }}>AI Analysis Result</p>
            <div style={{ padding: '14px 16px', borderRadius: 10, background: 'rgba(46,125,50,0.08)', border: '1px solid rgba(46,125,50,0.25)', marginBottom: 20 }}>
              <p style={{ fontSize: '0.82rem', fontWeight: 700, color: '#2E7D32', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>What This Means</p>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>
                {result.disease_info?.description || 'No common skin disease pattern was detected.'}
              </p>
            </div>
            <div style={{ padding: '14px 16px', borderRadius: 10, background: 'rgba(21,101,192,0.08)', border: '1px solid var(--border)' }}>
              <p style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Recommended Action</p>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', margin: 0, lineHeight: 1.5 }}>
                {result.disease_info?.action || 'No immediate action required. If you have any skin concerns, consult a dermatologist.'}
              </p>
            </div>
            <div className="d-flex flex-wrap gap-2 mt-4">
              <button onClick={onDownload} disabled={downloading} className="btn-primary-custom" style={{ fontSize: '0.9rem' }}>
                {downloading ? <><span className="spinner-border spinner-border-sm"></span> Generating...</> : <><i className="bi bi-file-earmark-pdf"></i> Download PDF Report</>}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-2" style={{ padding: '14px 18px', borderRadius: 10, background: 'rgba(230,81,0,0.07)', border: '1px solid rgba(230,81,0,0.2)', display: 'flex', gap: 10, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
        <i className="bi bi-shield-exclamation" style={{ color: 'var(--warning)', flexShrink: 0 }}></i>
        <span><strong>Medical Disclaimer:</strong> This AI analysis is for informational purposes only and does not constitute a medical diagnosis. Please consult a qualified dermatologist for professional evaluation and treatment.</span>
      </div>

      {zoomedImg && <ImageZoomModal src={zoomedImg} onClose={() => setZoomedImg(null)} />}
    </div>
  );
}

// ── Unknown condition result card ──────────────────────────────────────────
function UnknownResult({ result, onDownload, downloading }) {
  const [zoomedImg, setZoomedImg] = useState(null);

  return (
    <div className="fade-in">
      {/* Yellow unknown banner */}
      <div style={{ padding: '18px 22px', borderRadius: 12, background: 'rgba(230,81,0,0.09)', border: '1.5px solid rgba(230,81,0,0.35)', display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 20 }}>
        <i className="bi bi-question-circle-fill" style={{ color: 'var(--warning)', fontSize: 26, flexShrink: 0 }}></i>
        <div>
          <p style={{ fontWeight: 800, fontSize: '1rem', marginBottom: 4, color: 'var(--warning)' }}>Unknown Skin Condition</p>
          <p style={{ fontSize: '0.87rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>
            {result.warning || 'This condition does not match any of the 8 conditions our AI was trained on.'}
          </p>
        </div>
      </div>

      <div className="glass-card mb-4" style={{ padding: '28px' }}>
        <div className="row g-4 align-items-center">
          {result.image_url && (
            <div className="col-md-4">
              <div className="img-zoom-wrap" onClick={() => setZoomedImg(result.image_url)} title="Click to enlarge">
                <img src={result.image_url} alt="Analyzed skin" style={{ width: '100%', borderRadius: 12, objectFit: 'cover', maxHeight: 220, border: '1px solid var(--border)', display: 'block' }} />
                <div style={{ position: 'absolute', bottom: 8, right: 8, padding: '4px 8px', borderRadius: 6, background: 'rgba(0,0,0,0.55)', color: 'white', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 4, backdropFilter: 'blur(4px)' }}>
                  <i className="bi bi-zoom-in"></i> Zoom
                </div>
              </div>
            </div>
          )}
          <div className={result.image_url ? 'col-md-8' : 'col-12'}>
            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              <span className="badge-custom badge-warning"><i className="bi bi-question-circle-fill"></i>Outside Training Data</span>
            </div>
            <h3 style={{ fontFamily: 'Syne', fontSize: '1.6rem', margin: '0 0 4px' }}>Unknown Condition</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 20 }}>AI Analysis Result</p>
            <div style={{ padding: '14px 16px', borderRadius: 10, background: 'rgba(230,81,0,0.07)', border: '1px solid rgba(230,81,0,0.25)', marginBottom: 16 }}>
              <p style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--warning)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Why This Happened</p>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>
                {result.disease_info?.description || 'This condition is not in our training dataset of 8 conditions.'}
              </p>
            </div>
            <div style={{ padding: '14px 16px', borderRadius: 10, background: 'rgba(21,101,192,0.08)', border: '1px solid var(--border)' }}>
              <p style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Recommended Action</p>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', margin: 0, lineHeight: 1.5 }}>
                {result.disease_info?.action || 'Please consult a qualified dermatologist for an accurate diagnosis.'}
              </p>
            </div>
            {/* Our 8 trained conditions list */}
            <div style={{ marginTop: 16, padding: '12px 14px', borderRadius: 10, background: 'var(--surface-3)', border: '1px solid var(--border)' }}>
              <p style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Our AI Detects These 8 Conditions</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {['Actinic Keratosis', 'Basal Cell Carcinoma', 'Benign Keratosis', 'Dermatofibroma', 'Melanocytic Nevi', 'Melanoma', 'Vascular Lesion', 'Healthy Skin'].map(d => (
                  <span key={d} style={{ padding: '3px 10px', borderRadius: 100, background: 'var(--surface)', border: '1px solid var(--border)', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{d}</span>
                ))}
              </div>
            </div>
            <div className="d-flex flex-wrap gap-2 mt-4">
              <button onClick={onDownload} disabled={downloading} className="btn-primary-custom" style={{ fontSize: '0.9rem' }}>
                {downloading ? <><span className="spinner-border spinner-border-sm"></span> Generating...</> : <><i className="bi bi-file-earmark-pdf"></i> Download PDF Report</>}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-2" style={{ padding: '14px 18px', borderRadius: 10, background: 'rgba(230,81,0,0.07)', border: '1px solid rgba(230,81,0,0.2)', display: 'flex', gap: 10, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
        <i className="bi bi-shield-exclamation" style={{ color: 'var(--warning)', flexShrink: 0 }}></i>
        <span><strong>Medical Disclaimer:</strong> This AI analysis is for informational purposes only and does not constitute a medical diagnosis. Please consult a qualified dermatologist for professional evaluation and treatment.</span>
      </div>

      {zoomedImg && <ImageZoomModal src={zoomedImg} onClose={() => setZoomedImg(null)} />}
    </div>
  );
}

// ── Normal disease result card ─────────────────────────────────────────────
function AnalysisResult({ result, onDownload, downloading }) {
  const { isDark } = useTheme();
  const [modalCondition, setModalCondition] = useState(null);
  const [zoomedImg, setZoomedImg] = useState(null);

  // Route to special result components
  if (result.is_healthy) return <HealthyResult result={result} onDownload={onDownload} downloading={downloading} />;
  if (result.is_unknown) return <UnknownResult result={result} onDownload={onDownload} downloading={downloading} />;

  const sev       = SEVERITY_CONFIG[result.disease_info?.severity || 'unknown'];
  const confStyle = CONFIDENCE_STYLE[result.confidence_level || (result.confidence >= 70 ? 'high' : result.confidence >= 45 ? 'medium' : 'low')];
  const isUncertain = result.is_uncertain;

  const chartData = {
    labels:   Object.keys(result.probabilities),
    datasets: [{
      label:           'Probability (%)',
      data:            Object.values(result.probabilities),
      backgroundColor: Object.keys(result.probabilities).map(k => k === result.predicted_class ? 'rgba(21,101,192,0.85)' : 'rgba(21,101,192,0.18)'),
      borderColor:     Object.keys(result.probabilities).map(k => k === result.predicted_class ? '#1565C0' : 'rgba(21,101,192,0.25)'),
      borderWidth: 2, borderRadius: 6,
    }]
  };
  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ` ${ctx.parsed.y.toFixed(2)}%` } } },
    scales: {
      x: { grid: { display: false }, ticks: { color: isDark ? '#90A4AE' : '#546E7A', font: { size: 9 }, maxRotation: 30 } },
      y: { beginAtZero: true, max: 100, grid: { color: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }, ticks: { color: isDark ? '#90A4AE' : '#546E7A', callback: v => `${v}%` } }
    }
  };

  return (
    <div className="fade-in">
      {/* Warning banner — shown when model is uncertain */}
      {isUncertain && result.warning && (
        <div style={{ padding: '14px 18px', borderRadius: 10, background: 'rgba(230,81,0,0.08)', border: '1px solid rgba(230,81,0,0.3)', display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 16 }}>
          <i className="bi bi-exclamation-circle-fill" style={{ color: 'var(--warning)', fontSize: 20, flexShrink: 0, marginTop: 1 }}></i>
          <div>
            <p style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: 3, color: 'var(--warning)' }}>
              {result.confidence_level === 'low' ? `Low Confidence Result (${result.confidence.toFixed(1)}%)` : `Moderate Confidence Result (${result.confidence.toFixed(1)}%)`}
            </p>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>{result.warning}</p>
          </div>
        </div>
      )}

      <div className="glass-card mb-4" style={{ padding: '28px' }}>
        <div className="row g-4 align-items-center">
          {result.image_url && (
            <div className="col-md-4">
              <div className="img-zoom-wrap" onClick={() => setZoomedImg(result.image_url)} title="Click to enlarge">
                <img src={result.image_url} alt="Analyzed skin" style={{ width: '100%', borderRadius: 12, objectFit: 'cover', maxHeight: 220, border: '1px solid var(--border)', display: 'block' }} />
                <div style={{ position: 'absolute', bottom: 8, right: 8, padding: '4px 8px', borderRadius: 6, background: 'rgba(0,0,0,0.55)', color: 'white', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 4, backdropFilter: 'blur(4px)' }}>
                  <i className="bi bi-zoom-in"></i> Zoom
                </div>
              </div>
            </div>
          )}
          <div className={result.image_url ? 'col-md-8' : 'col-12'}>
            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              <span className={`badge-custom ${sev.badge}`}><i className={`bi bi-${sev.icon}`}></i>{sev.label}</span>
              {/* Confidence level badge */}
              <span style={{ padding: '4px 10px', borderRadius: 100, fontSize: '0.78rem', fontWeight: 700, background: result.confidence_level === 'high' ? 'rgba(21,101,192,0.10)' : result.confidence_level === 'medium' ? 'rgba(230,81,0,0.10)' : 'rgba(198,40,40,0.10)', color: confStyle.color, border: `1px solid ${result.confidence_level === 'high' ? 'rgba(21,101,192,0.25)' : result.confidence_level === 'medium' ? 'rgba(230,81,0,0.25)' : 'rgba(198,40,40,0.25)'}` }}>
                <i className={`bi bi-${result.confidence_level === 'high' ? 'check-circle' : result.confidence_level === 'medium' ? 'dash-circle' : 'x-circle'} me-1`}></i>
                {confStyle.label}
              </span>
            </div>

            <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
              <h3 style={{ fontFamily: 'Syne', fontSize: '1.6rem', margin: 0 }}>{result.predicted_class}</h3>
              <button onClick={() => setModalCondition(result.predicted_class)} style={{ padding: '4px 12px', borderRadius: 100, border: '1px solid var(--border)', background: 'var(--surface-3)', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5 }}>
                <i className="bi bi-info-circle"></i> Learn More
              </button>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 16 }}>AI Prediction Result</p>

            <div className="mb-4">
              <div className="d-flex justify-content-between mb-1">
                <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Confidence Score</span>
                <span style={{ fontSize: '0.88rem', fontWeight: 800, color: confStyle.color }}>
                  {result.confidence.toFixed(1)}%
                  {isUncertain && <i className="bi bi-exclamation-triangle ms-1" style={{ fontSize: '0.8rem' }}></i>}
                </span>
              </div>
              <div className="confidence-bar-wrap">
                <div className="confidence-bar-fill" style={{ width: `${result.confidence}%`, background: confStyle.barColor }}></div>
              </div>
              {isUncertain && (
                <p style={{ fontSize: '0.78rem', color: confStyle.color, marginTop: 5, marginBottom: 0 }}>
                  {result.confidence_level === 'low'
                    ? '⚠ Below 45% — professional consultation strongly advised'
                    : '⚠ Below 70% — consider consulting a dermatologist'}
                </p>
              )}
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button onClick={onDownload} disabled={downloading} className="btn-primary-custom" style={{ fontSize: '0.9rem' }}>
                {downloading ? <><span className="spinner-border spinner-border-sm"></span> Generating...</> : <><i className="bi bi-file-earmark-pdf"></i> Download PDF Report</>}
              </button>
              <button onClick={() => window.print()} className="btn-outline-custom" style={{ fontSize: '0.9rem' }}>
                <i className="bi bi-printer"></i> Print
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="glass-card" style={{ padding: '24px' }}>
            <h6 style={{ fontFamily: 'Syne', fontWeight: 700, marginBottom: 20, fontSize: '0.95rem' }}>
              <i className="bi bi-bar-chart-fill me-2" style={{ color: 'var(--primary)' }}></i>Probability Distribution
            </h6>
            <div style={{ height: 220 }}><Bar data={chartData} options={chartOptions} /></div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: 10, marginBottom: 0 }}>Highlighted bar = predicted condition</p>
          </div>
        </div>
        <div className="col-lg-5">
          <div className="glass-card h-100" style={{ padding: '24px' }}>
            <h6 style={{ fontFamily: 'Syne', fontWeight: 700, marginBottom: 16, fontSize: '0.95rem' }}>
              <i className="bi bi-clipboard2-pulse me-2" style={{ color: 'var(--primary)' }}></i>Clinical Information
            </h6>
            {result.disease_info?.description && (
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.65, marginBottom: 16 }}>{result.disease_info.description}</p>
            )}
            {result.disease_info?.symptoms?.length > 0 && (
              <div className="mb-3">
                <p style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Common Signs</p>
                {result.disease_info.symptoms.map((s, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 5, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    <i className="bi bi-dot" style={{ color: 'var(--primary)', flexShrink: 0, fontSize: '1.2rem', lineHeight: 1 }}></i>{s}
                  </div>
                ))}
              </div>
            )}
            {result.disease_info?.action && (
              <div style={{ padding: '12px 14px', borderRadius: 9, background: 'rgba(21,101,192,0.08)', border: '1px solid var(--border)' }}>
                <p style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Recommended Action</p>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', margin: 0, lineHeight: 1.5 }}>{result.disease_info.action}</p>
              </div>
            )}
            <button onClick={() => setModalCondition(result.predicted_class)} className="btn-outline-custom mt-3 w-100" style={{ justifyContent: 'center', fontSize: '0.88rem', padding: '9px' }}>
              <i className="bi bi-book"></i> Full Condition Guide
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4" style={{ padding: '14px 18px', borderRadius: 10, background: 'rgba(230,81,0,0.07)', border: '1px solid rgba(230,81,0,0.2)', display: 'flex', gap: 10, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
        <i className="bi bi-shield-exclamation" style={{ color: 'var(--warning)', flexShrink: 0 }}></i>
        <span><strong>Medical Disclaimer:</strong> This AI analysis is for informational purposes only and does not constitute a medical diagnosis. Please consult a qualified dermatologist for professional evaluation and treatment.</span>
      </div>

      {modalCondition && <ConditionModal condition={modalCondition} onClose={() => setModalCondition(null)} />}
      {zoomedImg && <ImageZoomModal src={zoomedImg} onClose={() => setZoomedImg(null)} />}
    </div>
  );
}

// ── History table row condition badge ──────────────────────────────────────
function ConditionBadge({ item }) {
  if (item.predicted_class === 'No Disease Detected') {
    return (
      <div>
        <div style={{ fontWeight: 600, fontSize: '0.92rem', color: '#2E7D32', display: 'flex', alignItems: 'center', gap: 5 }}>
          <i className="bi bi-check-circle-fill" style={{ fontSize: '0.85rem' }}></i>
          No Disease Detected
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Click to view details</div>
      </div>
    );
  }
  if (item.predicted_class === 'Unknown Condition') {
    return (
      <div>
        <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: 5 }}>
          <i className="bi bi-question-circle-fill" style={{ fontSize: '0.85rem' }}></i>
          Unknown Condition
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Click to view details</div>
      </div>
    );
  }
  return (
    <div>
      <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{item.predicted_class}</div>
      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Click to view details</div>
    </div>
  );
}

// ── History table with multi-select delete ─────────────────────────────────
function HistoryTable({ history, onDelete, onBulkDelete, onRedownload, onViewDetail }) {
  const [filter, setFilter]       = useState('');
  const [sortBy, setSortBy]       = useState('date');
  const [selected, setSelected]   = useState(new Set());   // selected IDs
  const [selectMode, setSelectMode] = useState(false);     // toggle select mode

  const filtered = history
    .filter(item => !filter || item.predicted_class.toLowerCase().includes(filter.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'date')       return new Date(b.created_at) - new Date(a.created_at);
      if (sortBy === 'confidence') return b.confidence - a.confidence;
      return a.predicted_class.localeCompare(b.predicted_class);
    });

  const allFilteredIds   = filtered.map(i => i.id);
  const allSelected      = allFilteredIds.length > 0 && allFilteredIds.every(id => selected.has(id));
  const someSelected     = selected.size > 0;

  const toggleSelectMode = () => {
    setSelectMode(m => !m);
    setSelected(new Set());
  };

  const toggleOne = (id) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (allSelected) {
      setSelected(new Set());
    } else {
      setSelected(new Set(allFilteredIds));
    }
  };

  const handleBulkDelete = () => {
    if (selected.size === 0) return;
    if (!window.confirm(`Delete ${selected.size} selected record(s)? This cannot be undone.`)) return;
    onBulkDelete([...selected]);
    setSelected(new Set());
    setSelectMode(false);
  };

  const exportCSV = () => {
    const rows = [['ID', 'Condition', 'Confidence (%)', 'Date'], ...history.map(i => [i.id, i.predicted_class, i.confidence.toFixed(2), new Date(i.created_at).toLocaleString()])];
    const csv  = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a'); a.href = url; a.download = 'DermaAI_History.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  const renderConfidence = (item) => {
    if (item.predicted_class === 'No Disease Detected' || item.predicted_class === 'Healthy Skin') {
      return <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#2E7D32' }}><i className="bi bi-check-circle-fill me-1"></i>Healthy</span>;
    }
    if (item.predicted_class === 'Unknown Condition') {
      return <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--warning)' }}><i className="bi bi-question-circle-fill me-1"></i>Unknown</span>;
    }
    const barColor  = item.confidence >= 70 ? undefined : item.confidence >= 45 ? 'linear-gradient(90deg, #F57C00, #E65100)' : 'linear-gradient(90deg, #C62828, #B71C1C)';
    const textColor = item.confidence >= 70 ? 'var(--primary)' : item.confidence >= 45 ? 'var(--warning)' : 'var(--danger)';
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 110 }}>
        <div className="confidence-bar-wrap" style={{ flex: 1, maxWidth: 70 }}>
          <div className="confidence-bar-fill" style={{ width: `${item.confidence}%`, background: barColor }}></div>
        </div>
        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: textColor }}>{item.confidence.toFixed(1)}%</span>
      </div>
    );
  };

  if (!history.length) return (
    <div style={{ textAlign: 'center', padding: '48px 16px' }}>
      <i className="bi bi-clock-history" style={{ fontSize: 36, color: 'var(--text-muted)', display: 'block', marginBottom: 12 }}></i>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>No analysis history yet. Upload a skin image to get started.</p>
    </div>
  );

  return (
    <div>
      {/* Toolbar */}
      <div className="d-flex flex-wrap gap-2 mb-4 align-items-center justify-content-between">
        <div style={{ position: 'relative', flex: '1 1 220px', maxWidth: 320 }}>
          <i className="bi bi-search" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 14 }}></i>
          <input className="form-control-custom" style={{ paddingLeft: 36, height: 38, fontSize: '0.88rem' }} placeholder="Search condition..." value={filter} onChange={e => setFilter(e.target.value)} />
        </div>
        <div className="d-flex gap-2 flex-wrap">
          <select className="form-control-custom" style={{ height: 38, fontSize: '0.88rem', paddingTop: 0, paddingBottom: 0, paddingLeft: 12, width: 'auto' }} value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="date">Newest First</option>
            <option value="confidence">By Confidence</option>
            <option value="name">By Condition</option>
          </select>

          {/* Select mode toggle */}
          <button
            onClick={toggleSelectMode}
            style={{ padding: '7px 14px', borderRadius: 8, border: `1px solid ${selectMode ? 'var(--primary)' : 'var(--border)'}`, background: selectMode ? 'rgba(21,101,192,0.10)' : 'var(--surface-3)', color: selectMode ? 'var(--primary)' : 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}
          >
            <i className={`bi bi-${selectMode ? 'check-square' : 'check2-square'}`}></i>
            {selectMode ? 'Cancel' : 'Select'}
          </button>

          {/* Delete selected — visible only in select mode with items selected */}
          {selectMode && someSelected && (
            <button
              onClick={handleBulkDelete}
              style={{ padding: '7px 14px', borderRadius: 8, border: '1px solid rgba(198,40,40,0.4)', background: 'rgba(198,40,40,0.10)', color: 'var(--danger)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap', animation: 'fadeIn 0.15s ease' }}
            >
              <i className="bi bi-trash3-fill"></i>
              Delete ({selected.size})
            </button>
          )}

          <button onClick={exportCSV} className="btn-outline-custom" style={{ padding: '7px 14px', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
            <i className="bi bi-download"></i> CSV
          </button>
        </div>
      </div>

      {/* Select all bar — only shown in select mode */}
      {selectMode && (
        <div style={{ padding: '10px 16px', borderRadius: 9, background: 'rgba(21,101,192,0.07)', border: '1px solid rgba(21,101,192,0.2)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.87rem', color: 'var(--primary)' }}>
          <input
            type="checkbox"
            checked={allSelected}
            onChange={toggleAll}
            style={{ width: 16, height: 16, cursor: 'pointer', accentColor: 'var(--primary)' }}
          />
          <span style={{ fontWeight: 600 }}>
            {someSelected
              ? `${selected.size} of ${filtered.length} selected`
              : `Select all ${filtered.length} visible records`}
          </span>
          {someSelected && (
            <button onClick={() => setSelected(new Set())} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.82rem' }}>
              Clear selection
            </button>
          )}
        </div>
      )}

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
          <i className="bi bi-search" style={{ fontSize: 28, display: 'block', marginBottom: 10 }}></i>
          No results for &ldquo;{filter}&rdquo;
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="table-custom">
            <thead>
              <tr>
                {selectMode && <th style={{ width: 40 }}></th>}
                {['Image', 'Condition', 'Confidence', 'Date', 'Actions'].map(h => <th key={h}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => {
                const isSelected = selected.has(item.id);
                return (
                  <tr
                    key={item.id}
                    style={{
                      cursor: 'pointer',
                      background: isSelected ? 'rgba(21,101,192,0.06)' : undefined,
                      outline: isSelected ? '2px solid rgba(21,101,192,0.25)' : undefined,
                    }}
                    onClick={() => selectMode ? toggleOne(item.id) : onViewDetail(item)}
                  >
                    {/* Checkbox cell — only in select mode */}
                    {selectMode && (
                      <td onClick={e => { e.stopPropagation(); toggleOne(item.id); }} style={{ paddingLeft: 12 }}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleOne(item.id)}
                          style={{ width: 16, height: 16, cursor: 'pointer', accentColor: 'var(--primary)' }}
                        />
                      </td>
                    )}
                    <td onClick={e => e.stopPropagation()}>
                      {item.image_url
                        ? <img src={item.image_url} alt="" style={{ width: 48, height: 48, borderRadius: 8, objectFit: 'cover', border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--border)'}`, transition: 'border 0.15s' }} />
                        : <div style={{ width: 48, height: 48, borderRadius: 8, background: 'var(--surface-3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><i className="bi bi-image" style={{ color: 'var(--text-muted)' }}></i></div>
                      }
                    </td>
                    <td><ConditionBadge item={item} /></td>
                    <td>{renderConfidence(item)}</td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      {new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(item.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</div>
                    </td>
                    <td onClick={e => e.stopPropagation()}>
                      {!selectMode ? (
                        <div className="d-flex gap-2">
                          <button onClick={() => onRedownload(item.id)} style={{ padding: '6px 10px', borderRadius: 7, border: '1px solid var(--border)', background: 'var(--surface-3)', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.82rem' }} title="Download PDF"><i className="bi bi-download"></i></button>
                          <button onClick={() => onDelete(item.id)} style={{ padding: '6px 10px', borderRadius: 7, border: '1px solid rgba(198,40,40,0.3)', background: 'rgba(198,40,40,0.08)', color: 'var(--danger)', cursor: 'pointer', fontSize: '0.82rem' }} title="Delete"><i className="bi bi-trash3"></i></button>
                        </div>
                      ) : (
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                          {isSelected ? '✓ selected' : 'click to select'}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'right', marginTop: 8 }}>
            Showing {filtered.length} of {history.length} records
            {selectMode && someSelected && <span style={{ color: 'var(--primary)', fontWeight: 600 }}> · {selected.size} selected</span>}
          </p>
        </div>
      )}
    </div>
  );
}

// ── Detail side panel ──────────────────────────────────────────────────────
function DetailPanel({ item, onClose, onDownload }) {
  const [conditionModal, setConditionModal] = useState(false);
  const isHealthy = item.predicted_class === 'No Disease Detected';
  const isUnknown = item.predicted_class === 'Unknown Condition';
  const showConditionGuide = !isHealthy && !isUnknown;

  return (
    <div style={{ position: 'fixed', right: 0, top: 0, bottom: 0, width: 420, maxWidth: '95vw', background: 'var(--surface)', boxShadow: '-8px 0 40px rgba(0,0,0,0.15)', zIndex: 8000, overflowY: 'auto', padding: '28px', borderLeft: '1px solid var(--border)', animation: 'slideInRight 0.3s cubic-bezier(0.4,0,0.2,1)' }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h5 style={{ fontFamily: 'Syne', fontWeight: 700, margin: 0 }}>Analysis Detail</h5>
        <button onClick={onClose} style={{ width: 34, height: 34, borderRadius: 9, border: '1px solid var(--border)', background: 'var(--surface-3)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}><i className="bi bi-x-lg"></i></button>
      </div>

      {item.image_url && <img src={item.image_url} alt="" style={{ width: '100%', borderRadius: 12, objectFit: 'cover', maxHeight: 200, marginBottom: 20, border: '1px solid var(--border)' }} />}

      {/* Result status banner */}
      {isHealthy && (
        <div style={{ padding: '12px 14px', borderRadius: 10, background: 'rgba(46,125,50,0.10)', border: '1px solid rgba(46,125,50,0.3)', marginBottom: 16, display: 'flex', gap: 10, alignItems: 'center' }}>
          <i className="bi bi-shield-check-fill" style={{ color: '#2E7D32', fontSize: 18 }}></i>
          <span style={{ fontWeight: 700, color: '#2E7D32', fontSize: '0.9rem' }}>No Disease Detected</span>
        </div>
      )}
      {isUnknown && (
        <div style={{ padding: '12px 14px', borderRadius: 10, background: 'rgba(230,81,0,0.09)', border: '1px solid rgba(230,81,0,0.3)', marginBottom: 16, display: 'flex', gap: 10, alignItems: 'center' }}>
          <i className="bi bi-question-circle-fill" style={{ color: 'var(--warning)', fontSize: 18 }}></i>
          <span style={{ fontWeight: 700, color: 'var(--warning)', fontSize: '0.9rem' }}>Unknown Condition — See Doctor</span>
        </div>
      )}

      <div style={{ padding: '16px', borderRadius: 12, background: 'var(--surface-3)', marginBottom: 16 }}>
        <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: 6 }}>Condition</div>
        <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '1.3rem', color: isHealthy ? '#2E7D32' : isUnknown ? 'var(--warning)' : 'var(--primary)', marginBottom: 8 }}>{item.predicted_class}</div>
        {!isHealthy && !isUnknown && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="confidence-bar-wrap" style={{ flex: 1 }}><div className="confidence-bar-fill" style={{ width: `${item.confidence}%` }}></div></div>
            <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.9rem' }}>{item.confidence.toFixed(1)}%</span>
          </div>
        )}
      </div>

      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 20 }}>
        <i className="bi bi-calendar3 me-2"></i>
        {new Date(item.created_at).toLocaleString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
      </div>

      {/* Probability breakdown — only for normal predictions */}
      {!isHealthy && !isUnknown && item.probabilities && (
        <>
          <h6 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '0.88rem', marginBottom: 12 }}>Probability Breakdown</h6>
          {Object.entries(item.probabilities).sort((a, b) => b[1] - a[1]).map(([cls, prob]) => (
            <div key={cls} style={{ marginBottom: 8 }}>
              <div className="d-flex justify-content-between mb-1">
                <span style={{ fontSize: '0.82rem', color: cls === item.predicted_class ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: cls === item.predicted_class ? 700 : 400 }}>{cls}</span>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: cls === item.predicted_class ? 'var(--primary)' : 'var(--text-muted)' }}>{prob.toFixed(1)}%</span>
              </div>
              <div className="confidence-bar-wrap" style={{ height: 6 }}><div className="confidence-bar-fill" style={{ width: `${prob}%`, background: cls === item.predicted_class ? undefined : 'var(--border)' }}></div></div>
            </div>
          ))}
        </>
      )}

      <div className="d-flex flex-column gap-2 mt-4">
        <button onClick={() => onDownload(item.id)} className="btn-primary-custom" style={{ justifyContent: 'center' }}><i className="bi bi-file-earmark-pdf"></i> Download PDF</button>
        {showConditionGuide && (
          <button onClick={() => setConditionModal(true)} className="btn-outline-custom" style={{ justifyContent: 'center' }}><i className="bi bi-book"></i> Condition Guide</button>
        )}
      </div>
      {conditionModal && <ConditionModal condition={item.predicted_class} onClose={() => setConditionModal(false)} />}
    </div>
  );
}

// ── Main Dashboard ─────────────────────────────────────────────────────────
export default function Dashboard() {
  const { user }       = useAuth();
  const { addToast }   = useToast();
  const [file, setFile]                     = useState(null);
  const [preview, setPreview]               = useState(null);
  const [analyzing, setAnalyzing]           = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [result, setResult]                 = useState(null);
  const [error, setError]                   = useState('');
  const [history, setHistory]               = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [downloading, setDownloading]       = useState(false);
  const [tab, setTab]                       = useState('analyze');
  const [selectedItem, setSelectedItem]     = useState(null);
  const resultRef                           = useRef(null);

  useEffect(() => { loadHistory(); }, []);

  const loadHistory = async () => {
    try { setHistoryLoading(true); const { data } = await api.get('/api/history/'); setHistory(data); }
    catch { } finally { setHistoryLoading(false); }
  };

  const onDrop = useCallback(accepted => {
    const f = accepted[0]; if (!f) return;
    if (!['image/jpeg', 'image/png'].includes(f.type)) { addToast('Only JPG and PNG images are accepted.', 'error'); return; }
    if (f.size > 5 * 1024 * 1024) { addToast('Image must be under 5MB.', 'error'); return; }
    setFile(f); setPreview(URL.createObjectURL(f)); setResult(null); setError('');
    addToast('Image loaded. Click "Analyze Image" to begin.', 'info');
  }, [addToast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'image/jpeg': [], 'image/png': [] }, maxSize: 5242880, multiple: false
  });

  const analyze = async () => {
    if (!file) return;
    setAnalyzing(true); setError(''); setResult(null); setUploadProgress(0);
    const formData = new FormData(); formData.append('image', file);
    try {
      const prog = setInterval(() => setUploadProgress(p => Math.min(p + 15, 85)), 200);
      const { data } = await api.post('/api/predict/', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      clearInterval(prog); setUploadProgress(100);
      setResult(data); loadHistory();

      // Toast message depends on result type
      if (data.is_healthy) {
        addToast('Analysis complete! No disease detected — skin appears healthy.', 'success');
      } else if (data.is_unknown) {
        addToast('Analysis complete! Unknown condition detected — please consult a doctor.', 'warning');
      } else {
        addToast(`Analysis complete! Detected: ${data.predicted_class}`, data.is_uncertain ? 'warning' : 'success');
      }

      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    } catch (err) {
      const errData = err.response?.data;
      const errMsg  = errData?.error || 'Analysis failed. Please try again.';
      const isNoSkin = errData?.code === 'NO_SKIN_DETECTED';
      setError(errMsg);
      if (isNoSkin) {
        addToast('No skin detected! Please upload a skin lesion image.', 'warning');
      } else {
        addToast('Analysis failed. Please try again.', 'error');
      }
    } finally { setAnalyzing(false); setTimeout(() => setUploadProgress(0), 1000); }
  };

  const downloadReport = async (id) => {
    setDownloading(true); addToast('Generating PDF report...', 'info');
    try {
      const response = await api.get(`/api/history/${id}/report/`, { responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      const a   = document.createElement('a'); a.href = url; a.download = `DermaAI_Report_${id}.pdf`; a.click();
      URL.revokeObjectURL(url); addToast('PDF downloaded successfully!', 'success');
    } catch { addToast('Could not generate report.', 'error'); }
    finally { setDownloading(false); }
  };

  const deleteHistory = async (id) => {
    if (!window.confirm('Delete this analysis record?')) return;
    try {
      await api.delete(`/api/history/${id}/`);
      setHistory(h => h.filter(i => i.id !== id));
      if (selectedItem?.id === id) setSelectedItem(null);
      addToast('Record deleted.', 'success');
    } catch { addToast('Delete failed.', 'error'); }
  };

  const bulkDeleteHistory = async (ids) => {
    try {
      const { data } = await api.post('/api/history/bulk-delete/', { ids });
      setHistory(h => h.filter(i => !ids.includes(i.id)));
      if (selectedItem && ids.includes(selectedItem.id)) setSelectedItem(null);
      addToast(`${data.deleted} record(s) deleted.`, 'success');
    } catch { addToast('Bulk delete failed.', 'error'); }
  };

  const resetUpload = () => { setFile(null); setPreview(null); setResult(null); setError(''); };

  return (
    <div className="page-enter" style={{ minHeight: 'calc(100vh - var(--navbar-h))', padding: '40px 0 60px' }}>
      <div className="container-xl">
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-5 fade-in">
          <div>
            <h1 style={{ fontFamily: 'Syne', fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', marginBottom: 4 }}>Dashboard</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', margin: 0 }}>Welcome back, <strong>{user?.first_name || user?.username}</strong>. Ready for a new analysis?</p>
          </div>
          <div className="d-flex gap-2 mt-2 mt-md-0">
            <div style={{ padding: '8px 16px', borderRadius: 9, background: 'var(--surface-3)', border: '1px solid var(--border)', fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <i className="bi bi-graph-up" style={{ color: 'var(--primary)' }}></i>{history.length} Total Analyses
            </div>
          </div>
        </div>

        <div className="d-flex gap-2 mb-5 fade-in fade-in-1">
          {[['analyze', 'camera', 'New Analysis'], ['history', 'clock-history', 'Analysis History']].map(([key, icon, label]) => (
            <button key={key} onClick={() => setTab(key)} className="tab-btn" style={{ padding: '10px 22px', borderRadius: 10, cursor: 'pointer', border: 'none', background: tab === key ? 'var(--primary)' : 'var(--surface)', color: tab === key ? 'white' : 'var(--text-secondary)', fontFamily: 'DM Sans', fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 7, boxShadow: tab === key ? '0 4px 14px rgba(21,101,192,0.3)' : 'var(--shadow-sm)', transition: 'var(--transition)' }}>
              <i className={`bi bi-${icon}`}></i>{label}
              {key === 'history' && history.length > 0 && <span style={{ background: tab === 'history' ? 'rgba(255,255,255,0.25)' : 'var(--surface-3)', color: tab === 'history' ? 'white' : 'var(--primary)', borderRadius: '100px', padding: '1px 8px', fontSize: '0.78rem', fontWeight: 700 }}>{history.length}</span>}
            </button>
          ))}
        </div>

        {tab === 'analyze' && (
          <div className="row g-4 fade-in">
            <div className="col-lg-5">
              <div className="glass-card" style={{ padding: '28px' }}>
                <h5 style={{ fontFamily: 'Syne', fontWeight: 700, marginBottom: 6 }}>Upload Skin Image</h5>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 20 }}>Accepted: JPG, PNG · Max size: 5MB</p>
                {!preview ? (
                  <div {...getRootProps()} className={`dropzone-area ${isDragActive ? 'active' : ''}`}>
                    <input {...getInputProps()} />
                    <div style={{ width: 56, height: 56, borderRadius: 14, background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                      <i className="bi bi-cloud-arrow-up text-white" style={{ fontSize: 24 }}></i>
                    </div>
                    <p style={{ fontWeight: 600, marginBottom: 6, fontSize: '1rem' }}>{isDragActive ? 'Drop the image here' : 'Drag & drop your image'}</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 16 }}>or click to browse files</p>
                    <span className="btn-outline-custom" style={{ fontSize: '0.88rem', padding: '8px 20px' }}><i className="bi bi-folder2-open"></i> Browse Files</span>
                  </div>
                ) : (
                  <div className="dropzone-area has-image" style={{ padding: 16 }}>
                    <div className="img-zoom-wrap" style={{ marginBottom: 12 }}>
                      <img src={preview} alt="Preview" style={{ width: '100%', maxHeight: 240, objectFit: 'contain', borderRadius: 8, display: 'block' }} />
                    </div>
                    {uploadProgress > 0 && uploadProgress < 100 && (
                      <div className="mb-3">
                        <div className="d-flex justify-content-between mb-1">
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Uploading & analyzing...</span>
                          <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 700 }}>{uploadProgress}%</span>
                        </div>
                        <div className="upload-progress-wrap"><div className="upload-progress-fill" style={{ width: `${uploadProgress}%` }}></div></div>
                      </div>
                    )}
                    <div className="d-flex gap-2 mt-2">
                      <button onClick={resetUpload} className="btn-outline-custom" style={{ flex: 1, justifyContent: 'center', padding: '8px', fontSize: '0.88rem' }}><i className="bi bi-arrow-counterclockwise"></i> Change</button>
                      <button onClick={analyze} disabled={analyzing} className="btn-primary-custom" style={{ flex: 2, justifyContent: 'center', padding: '8px', fontSize: '0.88rem' }}>
                        {analyzing ? <><span className="spinner-border spinner-border-sm"></span> Analyzing...</> : <><i className="bi bi-cpu"></i> Analyze Image</>}
                      </button>
                    </div>
                  </div>
                )}
                {error && (
                  <div className="alert-custom mt-3" style={{ background: 'rgba(220,38,38,0.08)', border: '1.5px solid rgba(220,38,38,0.3)', borderRadius: 12, padding: '14px 18px', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <i className="bi bi-exclamation-triangle-fill" style={{ color: '#dc2626', fontSize: '1.1rem', flexShrink: 0, marginTop: 2 }}></i>
                    <div>
                      <div style={{ fontWeight: 700, color: '#dc2626', marginBottom: 4, fontSize: '0.95rem' }}>
                        {error.includes('skin') || error.includes('Skin') ? '🚫 No Skin Detected' : 'Analysis Failed'}
                      </div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.87rem', lineHeight: 1.6 }}>{error}</div>
                      {(error.includes('skin') || error.includes('Skin')) && (
                        <div style={{ marginTop: 10, padding: '10px 14px', background: 'rgba(21,101,192,0.08)', borderRadius: 8, fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                          <strong style={{ color: 'var(--primary)' }}>✅ Tips for a good image:</strong>
                          <ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.9 }}>
                            <li>Take a close-up photo of the skin lesion</li>
                            <li>Ensure good lighting (natural light is best)</li>
                            <li>The skin area should fill most of the image</li>
                            <li>Keep the camera steady to avoid blur</li>
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                <div className="mt-4 p-3" style={{ borderRadius: 10, background: 'var(--surface-3)', border: '1px solid var(--border)' }}>
                  <p style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: 8 }}>Tips for Best Results</p>
                  {['Use clear, well-lit, in-focus images', 'Center the skin area in frame', 'Avoid heavy filters or editing', 'Photograph a single lesion at a time'].map((tip, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 4, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      <i className="bi bi-check2" style={{ color: 'var(--success)' }}></i>{tip}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              {analyzing ? (
                <div className="glass-card" style={{ padding: '60px 28px', textAlign: 'center' }}>
                  <div className="analysis-spinner" style={{ alignItems: 'center' }}>
                    <div className="spinner-ring" style={{ width: 72, height: 72, borderWidth: 5 }}></div>
                    <div>
                      <p style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '1.1rem', marginBottom: 6 }}>Analyzing image using advanced AI technology</p>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Processing<span className="pulse-dot ms-1">.</span><span className="pulse-dot">.</span><span className="pulse-dot">.</span></p>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                      {['Preprocessing image', 'Running AI model', 'Generating report'].map((step, i) => (
                        <span key={i} className="badge-custom badge-primary" style={{ fontSize: '0.75rem' }}><i className="bi bi-gear-fill" style={{ animation: `spin ${1 + i * 0.3}s linear infinite` }}></i>{step}</span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : result ? (
                <div ref={resultRef}><AnalysisResult result={result} onDownload={() => downloadReport(result.id)} downloading={downloading} /></div>
              ) : (
                <div className="glass-card" style={{ padding: '60px 28px', textAlign: 'center' }}>
                  <div style={{ width: 80, height: 80, borderRadius: 20, background: 'var(--surface-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', border: '2px dashed var(--border)' }}>
                    <i className="bi bi-activity" style={{ fontSize: 32, color: 'var(--text-muted)' }}></i>
                  </div>
                  <h4 style={{ fontFamily: 'Syne', fontWeight: 700, marginBottom: 10 }}>Upload an Image to Begin</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', maxWidth: 320, margin: '0 auto' }}>Your AI-powered skin analysis results will appear here with detailed condition information.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'history' && (
          <div className="glass-card fade-in" style={{ padding: '28px' }}>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h5 style={{ fontFamily: 'Syne', fontWeight: 700, marginBottom: 4 }}>Analysis History</h5>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>{history.length} records · Click any row to view details</p>
              </div>
              <button onClick={loadHistory} style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-3)', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem' }}>
                <i className="bi bi-arrow-clockwise"></i> Refresh
              </button>
            </div>
            {historyLoading ? (
              <table className="table-custom">
                <thead><tr>{['Image', 'Condition', 'Confidence', 'Date', 'Actions'].map(h => <th key={h}>{h}</th>)}</tr></thead>
                <tbody>{[1, 2, 3].map(i => <TableRowSkeleton key={i} />)}</tbody>
              </table>
            ) : (
              <HistoryTable history={history} onDelete={deleteHistory} onBulkDelete={bulkDeleteHistory} onRedownload={downloadReport} onViewDetail={setSelectedItem} />
            )}
          </div>
        )}
      </div>

      {selectedItem && (
        <>
          <div onClick={() => setSelectedItem(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', zIndex: 7999, backdropFilter: 'blur(2px)' }} />
          <DetailPanel item={selectedItem} onClose={() => setSelectedItem(null)} onDownload={downloadReport} />
        </>
      )}
    </div>
  );
}
