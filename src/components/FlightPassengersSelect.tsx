import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react'

type FlightPassengersSelectProps = {
  id: string
  name: string
  value: string
  onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void
  hasError?: boolean
}

const OPTIONS = [1, 2, 3, 4, 5, 6] as const

function labelFor(count: number): string {
  return `${count} ${count === 1 ? 'passageiro' : 'passageiros'}`
}

export function FlightPassengersSelect({
  id,
  name,
  value,
  onChange,
  hasError = false,
}: FlightPassengersSelectProps) {
  const listId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [open])

  const emitValue = (next: string) => {
    onChange({ target: { name, value: next } } as ChangeEvent<HTMLSelectElement>)
  }

  const parsed = Number(value)
  const isValid =
    value !== '' && Number.isInteger(parsed) && parsed >= OPTIONS[0] && parsed <= OPTIONS[OPTIONS.length - 1]
  const display = isValid ? labelFor(parsed) : ''

  return (
    <div className={`passengers-select${open ? ' is-open' : ''}`} ref={rootRef}>
      <button
        type="button"
        id={id}
        className={`form-select passengers-select-trigger${hasError ? ' error' : ''}${!display ? ' is-empty' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((current) => !current)}
      >
        {display}
      </button>
      {open && (
        <ul id={listId} className="passengers-select-list" role="listbox" aria-label="Passageiros">
          {OPTIONS.map((count) => (
            <li key={count} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={value === String(count)}
                className={`passengers-select-option${value === String(count) ? ' is-selected' : ''}`}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  emitValue(String(count))
                  setOpen(false)
                }}
              >
                {labelFor(count)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}