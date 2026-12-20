import { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';
import { cn } from '@/lib/utils';
const ToastContext = createContext(null);
const VARIANT_STYLES = {
    success: { icon: CheckCircle2, className: 'border-success-500/30 bg-success-50 text-success-700' },
    error: { icon: XCircle, className: 'border-danger-500/30 bg-danger-50 text-danger-700' },
    warning: { icon: AlertTriangle, className: 'border-warning-500/30 bg-warning-50 text-warning-600' },
    info: { icon: Info, className: 'border-info-500/30 bg-info-50 text-info-600' },
};
export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    const dismiss = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);
    const toast = useCallback((t) => {
        const id = crypto.randomUUID();
        setToasts((prev) => [...prev, { ...t, id }]);
        window.setTimeout(() => dismiss(id), 5000);
    }, [dismiss]);
    return (<ToastContext.Provider value={{ toast }}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2">
        {toasts.map((t) => {
            const { icon: Icon, className } = VARIANT_STYLES[t.variant];
            return (<div key={t.id} role="alert" className={cn('toast-enter pointer-events-auto flex items-start gap-3 rounded-lg border bg-white p-4 shadow-lg', className)}>
              <Icon className="mt-0.5 h-5 w-5 shrink-0"/>
              <div className="flex-1 text-sm">
                <p className="font-medium">{t.title}</p>
                {t.description && <p className="mt-0.5 text-sm opacity-90">{t.description}</p>}
              </div>
              <button onClick={() => dismiss(t.id)} className="shrink-0 rounded p-0.5 opacity-60 hover:opacity-100" aria-label="Fermer">
                <X className="h-4 w-4"/>
              </button>
            </div>);
        })}
      </div>
    </ToastContext.Provider>);
}
export function useToast() {
    const ctx = useContext(ToastContext);
    if (!ctx)
        throw new Error('useToast must be used within a ToastProvider');
    return ctx;
}
