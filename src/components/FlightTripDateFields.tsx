import { useEffect, useRef } from 'react'
import type { FormErrors } from '../types'

type FlightTripTypeBarProps = {
  idPrefix: 'flight' | 'booking'
  comVolta: boolean
  onTripTypeChange: (comVolta: boolean) => void
}

export function FlightTripTypeBar({ idPrefix, comVolta, onTripTypeChange }: FlightTripTypeBarProps) {
  const tripTypeId = `${idPrefix}-trip-type`

  return (
    <div className="flight-trip-type-row">
      <span className="flight-trip-type-row__label" id={`${tripTypeId}-label`}>
        Tipo de viagem
      </span>
      <div
        className="flight-trip-type"
        role="group"
        aria-labelledby={`${tripTypeId}-label`}
      >
        <button
          type="button"
          className={`flight-trip-type-btn ${!comVolta ? 'active' : ''}`}
          aria-pressed={!comVolta}
          onClick={() => onTripTypeChange(false)}
        >
          Só ida
        </button>
        <button
          type="button"
          className={`flight-trip-type-btn ${comVolta ? 'active' : ''}`}
          aria-pressed={comVolta}
          onClick={() => onTripTypeChange(true)}
        >
          Ida e volta
        </button>
      </div>
    </div>
  )
}

type FlightTripDateFieldsProps = {
  idPrefix: 'flight' | 'booking'
  comVolta: boolean
  focusVoltaOnShowRef: React.RefObject<boolean>
  dataIda: string
  dataVolta: string
  minDate: string
  errors: FormErrors
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void
}

export function FlightTripDateFields({
  idPrefix,
  comVolta,
  focusVoltaOnShowRef,
  dataIda,
  dataVolta,
  minDate,
  errors,
  onChange,
}: FlightTripDateFieldsProps) {
  const voltaInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!comVolta || !focusVoltaOnShowRef.current) return
    focusVoltaOnShowRef.current = false
    queueMicrotask(() => {
      voltaInputRef.current?.focus({ preventScroll: true })
      try {
        voltaInputRef.current?.showPicker?.()
      } catch {
        /* showPicker não suportado ou bloqueado pelo navegador */
      }
    })
  }, [comVolta, focusVoltaOnShowRef])

  return (
    <>
      <div className="form-group search-field">
        <label className="form-label" htmlFor={`${idPrefix}-dataIda`}>
          Ida
        </label>
        <input
          type="date"
          id={`${idPrefix}-dataIda`}
          className={`form-input form-date-input${!dataIda ? ' is-empty' : ''}${errors.dataIda ? ' error' : ''}`}
          name="dataIda"
          value={dataIda}
          min={minDate}
          onChange={onChange}
        />
        {errors.dataIda && <span className="form-error">{errors.dataIda}</span>}
      </div>
      {comVolta ? (
        <div className="form-group search-field flight-trip-volta-field">
          <label className="form-label" htmlFor={`${idPrefix}-dataVolta`}>
            Volta
          </label>
          <input
            ref={voltaInputRef}
            type="date"
            id={`${idPrefix}-dataVolta`}
            className={`form-input form-date-input${!dataVolta ? ' is-empty' : ''}${errors.dataVolta ? ' error' : ''}`}
            name="dataVolta"
            value={dataVolta}
            min={dataIda || minDate}
            onChange={onChange}
          />
          {errors.dataVolta && <span className="form-error">{errors.dataVolta}</span>}
        </div>
      ) : null}
    </>
  )
}