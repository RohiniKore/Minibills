import React from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function ToastContainer({ toasts }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type === 'error' ? 'error' : 'success'}`}>
          {t.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle2 size={20} />}
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
