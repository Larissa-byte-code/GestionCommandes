import type { ReactNode } from 'react'

interface Props { id: string; label: string; required?: boolean; error?: string; hint?: string; full?: boolean; children: ReactNode }

export function Field({ id, label, required, error, hint, full, children }: Props) {
  return (
    <div className={`field${full ? ' field--full' : ''}`}>
      <label htmlFor={id}>{label} {required && <span className="required" aria-hidden="true">*</span>}</label>
      {children}
      {hint && !error && <span className="hint">{hint}</span>}
      {error && <span className="field-error" id={`${id}-error`} role="alert">{error}</span>}
    </div>
  )
}