import { useId } from 'react'
import { COUNTRY_SUGGESTIONS } from '../utils/fairScope'

// Campo Nazione condiviso da trattative ed eventi fiera.
export default function NazioneField({ value, onChange, scope, extraCountries = [] }) {
  const id = useId()
  const options = [...new Set([...extraCountries, ...COUNTRY_SUGGESTIONS])].sort((a, b) => a.localeCompare(b, 'it'))
  return (
    <div>
      <label className="label" htmlFor={id}>Nazione{scope === 'international' ? ' *' : ''}</label>
      <input
        id={id}
        className="input"
        list={`${id}-list`}
        maxLength={60}
        placeholder={scope === 'international' ? 'Es. Germania' : 'Italia'}
        value={value || ''}
        onChange={e => onChange(e.target.value)}
      />
      <datalist id={`${id}-list`}>{options.map(nazione => <option key={nazione} value={nazione} />)}</datalist>
      <p className="text-xs text-gray-500 mt-1">
        {scope === 'international'
          ? 'Obbligatoria. Vuota o Italia = la scheda passa nella sezione nazionale.'
          : 'Vuota = Italia. Con una nazione estera la scheda passa nella sezione internazionale.'}
      </p>
    </div>
  )
}
