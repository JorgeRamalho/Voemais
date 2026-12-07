import type { FormErrors } from '../types'
import { PlaceSuggestInput } from './PlaceSuggestInput'

type FlightRouteFieldsProps = {
  idPrefix: 'flight' | 'booking'
  origem: string
  destino: string
  errors: FormErrors
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void
  onSwap: () => void
}

export function FlightRouteFields({
  idPrefix,
  origem,
  destino,
  errors,
  onChange,
  onSwap,
}: FlightRouteFieldsProps) {
  const origemId = `${idPrefix}-origem`
  const destinoId = `${idPrefix}-destino`

  return (
    <div className="flight-route-fields">
      <div className="form-group search-field flight-route-field">
        <label className="form-label" htmlFor={origemId}>
          Origem
        </label>
        <PlaceSuggestInput
          id={origemId}
          name="origem"
          searchScope="global"
          value={origem}
          onChange={onChange}
          placeholder="De"
          hasError={Boolean(errors.origem)}
        />
        {errors.origem ? <span className="form-error">{errors.origem}</span> : null}
      </div>

      <div className="flight-route-swap-wrap">
        <button
          type="button"
          className="flight-route-swap"
          onClick={onSwap}
          aria-label="Trocar origem e destino"
          title="Trocar origem e destino"
        >
          ⇄
        </button>
      </div>

      <div className="form-group search-field flight-route-field">
        <label className="form-label" htmlFor={destinoId}>
          Destino
        </label>
        <PlaceSuggestInput
          id={destinoId}
          name="destino"
          searchScope="global"
          value={destino}
          onChange={onChange}
          placeholder="Para"
          hasError={Boolean(errors.destino)}
        />
        {errors.destino ? <span className="form-error">{errors.destino}</span> : null}
      </div>
    </div>
  )
}