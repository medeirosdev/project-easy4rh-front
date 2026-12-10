import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cn } from './cn'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Modal acessível: Esc fecha, foco fica preso dentro, rolagem da página trava
 * e o foco volta para quem abriu. No celular abre como "gaveta" de baixo.
 *
 *   <Dialog open={open} onClose={...} title="Candidatar-se">…</Dialog>
 */
export default function Dialog({ open, onClose, title, description, size = 'md', dismissible = true, className, children, footer }) {
  const panelRef = useRef(null)
  const titleId = useId()
  const descId = useId()
  // Ref para o efeito não reiniciar (e roubar o foco) quando o pai recria onClose
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'

    const panel = panelRef.current
    // Foca o campo marcado com data-autofocus; senão, o próprio painel (Tab entra no conteúdo)
    const first = panel?.querySelector('[data-autofocus]')
    ;(first || panel)?.focus({ preventScroll: true })

    const onKey = (e) => {
      if (e.key === 'Escape' && dismissible) { e.stopPropagation(); onCloseRef.current?.() }
      if (e.key !== 'Tab' || !panel) return
      const items = [...panel.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null)
      if (!items.length) return
      const [head, tail] = [items[0], items[items.length - 1]]
      if (e.shiftKey && document.activeElement === head) { e.preventDefault(); tail.focus() }
      else if (!e.shiftKey && document.activeElement === tail) { e.preventDefault(); head.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      previous?.focus?.({ preventScroll: true })
    }
  }, [open, dismissible])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6">
      <div
        className="absolute inset-0 animate-fade-in bg-navy/60 backdrop-blur-sm"
        onClick={dismissible ? onClose : undefined}
        aria-hidden
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className={cn(
          'relative flex max-h-[92dvh] w-full flex-col overflow-hidden bg-white shadow-lift outline-none',
          'animate-sheet-up rounded-t-3xl sm:animate-pop-in sm:rounded-3xl',
          size === 'sm' && 'sm:max-w-md',
          size === 'md' && 'sm:max-w-xl',
          size === 'lg' && 'sm:max-w-2xl',
          className,
        )}
      >
        <span className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-line sm:hidden" aria-hidden />
        {(title || dismissible) && (
          <div className="flex items-start justify-between gap-4 px-6 pb-2 pt-4 sm:px-8 sm:pt-7">
            <div className="min-w-0">
              {title && <h2 id={titleId} className="font-display text-xl font-bold text-navy sm:text-2xl">{title}</h2>}
              {description && <p id={descId} className="mt-1 text-sm text-muted">{description}</p>}
            </div>
            {dismissible && (
              <button
                type="button"
                onClick={onClose}
                className="-mr-2 grid size-10 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-canvas hover:text-ink"
                aria-label="Fechar"
              >
                <X className="size-5" aria-hidden />
              </button>
            )}
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6 sm:px-8">{children}</div>
        {footer && <div className="border-t border-line bg-canvas/60 px-6 py-4 sm:px-8">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}
