import { useState, useEffect, createContext, useContext, useCallback } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success', duration = 4000) => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(t => t.filter(x => x.id !== id));
  }, []);

  const icons = { success: 'check-circle-fill', error: 'exclamation-triangle-fill', info: 'info-circle-fill', warning: 'exclamation-circle-fill' };
  const colors = {
    success: { bg: '#E8F5E9', border: '#C8E6C9', color: '#1B5E20', icon: '#2E7D32' },
    error: { bg: '#FFEBEE', border: '#FFCDD2', color: '#B71C1C', icon: '#C62828' },
    info: { bg: '#E3F2FD', border: '#BBDEFB', color: '#0D47A1', icon: '#1565C0' },
    warning: { bg: '#FFF3E0', border: '#FFE0B2', color: '#E65100', icon: '#F57C00' },
  };

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div style={{
        position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
        display: 'flex', flexDirection: 'column', gap: 10,
        maxWidth: 360, width: '90vw'
      }}>
        {toasts.map(toast => {
          const c = colors[toast.type] || colors.info;
          return (
            <div key={toast.id} style={{
              background: c.bg, border: `1px solid ${c.border}`,
              borderRadius: 12, padding: '14px 16px',
              display: 'flex', alignItems: 'flex-start', gap: 12,
              boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
              animation: 'slideInRight 0.3s cubic-bezier(0.4,0,0.2,1)',
            }}>
              <i className={`bi bi-${icons[toast.type]}`} style={{ color: c.icon, fontSize: 18, flexShrink: 0, marginTop: 1 }}></i>
              <span style={{ color: c.color, fontSize: '0.9rem', fontWeight: 500, flex: 1, lineHeight: 1.5 }}>{toast.message}</span>
              <button onClick={() => removeToast(toast.id)} style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: c.color, opacity: 0.6, padding: 0, fontSize: 14, flexShrink: 0
              }}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
