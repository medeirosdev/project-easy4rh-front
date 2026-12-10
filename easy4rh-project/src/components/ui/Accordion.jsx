import { useId, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from './cn'

function AccordionItem({ question, answer, index, numbered, defaultOpen }) {
  const [open, setOpen] = useState(defaultOpen)
  const id = useId()
  return (
    <div className="border-b border-line last:border-b-0">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center gap-4 py-5 text-left"
        >
          {numbered && (
            <span className="font-display text-sm font-bold text-brand-500 tabular-nums">
              {String(index + 1).padStart(2, '0')}
            </span>
          )}
          <span className={cn('flex-1 text-base font-semibold', open ? 'text-brand-700' : 'text-ink')}>{question}</span>
          <ChevronDown className={cn('size-5 shrink-0 text-muted transition-transform', open && 'rotate-180')} aria-hidden />
        </button>
      </h3>
      <div id={id} hidden={!open} className={cn('pb-5 text-[15px] leading-relaxed text-muted', numbered && 'pl-9')}>
        {answer}
      </div>
    </div>
  )
}

/** Lista de perguntas e respostas expansíveis. items: [{ q, a }] */
export default function Accordion({ items, numbered = false, className, defaultOpenFirst = false }) {
  return (
    <div className={cn('rounded-2xl bg-white px-6 ring-1 ring-line', className)}>
      {items.map((item, i) => (
        <AccordionItem key={item.q} question={item.q} answer={item.a} index={i} numbered={numbered} defaultOpen={defaultOpenFirst && i === 0} />
      ))}
    </div>
  )
}
