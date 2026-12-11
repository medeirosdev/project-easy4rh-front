// ============================================================
// Retorno ao usuário nos painéis: toasts (mensagens rápidas no canto)
// e confirmação em modal (substitui window.confirm).
//
//   const toast = useToast();      toast.success('Vaga publicada')
//   const confirm = useConfirm();  if (await confirm({ title: 'Encerrar?' })) …
// ============================================================

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { CheckCircle2, Info, X, XCircle } from 'lucide-react'
import Dialog from '../ui/Dialog'
import Button from '../ui/Button'
import { cn } from '../ui/cn'

const ToastCtx = createContext(null)
const ConfirmCtx = createContext(null)

const TOAST_STYLE = {
  success: [CheckCircle2, 'text-emerald-500'],
  error: [XCircle, 'text-red-500'],
  info: [Info, 'text-brand-500'],
}

export function FeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const seq = useRef(0)

  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), [])
  const push = useCallback((tone, message, opts = {}) => {
    const id = ++seq.current
    setToasts((t) => [...t.slice(-3), { id, tone, message, action: opts.action }])
    setTimeout(() => dismiss(id), opts.duration ?? (tone === 'error' ? 7000 : 4000))
  }, [dismiss])

  const toast = useMemo(() => ({
    success: (m, o) => push('success', m, o),
    error: (m, o) => push('error', m, o),
    info: (m, o) => push('info', m, o),
  }), [push])

  // Confirmação: guarda o resolve da Promise até o usuário escolher
  const [ask, setAsk] = useState(null)
  const confirm = useCallback((opts) => new Promise((resolve) => setAsk({ ...opts, resolve })), [])
  const answer = (value) => { ask?.resolve(value); setAsk(null) }

  return (
    <ToastCtx.Provider value={toast}>
      <ConfirmCtx.Provider value={confirm}>
        {children}

        <Dialog
          open={!!ask}
          onClose={() => answer(false)}
          title={ask?.title}
          description={ask?.description}
          size="sm"
          footer={
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="secondary" onClick={() => answer(false)}>{ask?.cancelLabel || 'Cancelar'}</Button>
              <Button
                data-autofocus
                onClick={() => answer(true)}
                className={ask?.tone === 'danger' ? 'bg-red-600 hover:bg-red-700' : undefined}
              >
                {ask?.confirmLabel || 'Confirmar'}
              </Button>
            </div>
          }
        >
          {ask?.body && <div className="text-sm leading-relaxed text-muted">{ask.body}</div>}
        </Dialog>

        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[120] flex flex-col items-center gap-2 p-4 sm:bottom-auto sm:top-0 sm:p-6" aria-live="polite">
          {toasts.map((t) => {
            const [Icon, iconCls] = TOAST_STYLE[t.tone]
            return (
              <div key={t.id} role={t.tone === 'error' ? 'alert' : 'status'} className="pointer-events-auto flex w-full max-w-sm animate-pop-in items-start gap-3 rounded-2xl bg-navy px-4 py-3.5 text-sm text-white shadow-lift">
                <Icon className={cn('mt-0.5 size-5 shrink-0', iconCls)} aria-hidden />
                <p className="min-w-0 flex-1 leading-relaxed">{t.message}</p>
                {t.action && (
                  <button type="button" onClick={() => { t.action.onClick(); dismiss(t.id) }} className="shrink-0 font-semibold text-brand-200 hover:text-white">
                    {t.action.label}
                  </button>
                )}
                <button type="button" onClick={() => dismiss(t.id)} className="-m-1 grid size-7 shrink-0 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white" aria-label="Fechar">
                  <X className="size-4" aria-hidden />
                </button>
              </div>
            )
          })}
        </div>
      </ConfirmCtx.Provider>
    </ToastCtx.Provider>
  )
}

export const useToast = () => useContext(ToastCtx)
export const useConfirm = () => useContext(ConfirmCtx)
