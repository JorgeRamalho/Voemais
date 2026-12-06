import { useEffect, useId, useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react'
import { cityCompletionRest, suggestCities } from '../data/places'
import {
  citiesForInlineCompletion,
  mergeCityCandidates,
  searchCitiesGlobal,
} from '../services/citySearch.service'

const LIST_LIMIT = 8

type PlaceSuggestInputProps = {
  id: string
  name: string
  value: string
  onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void
  placeholder?: string
  hasError?: boolean
  /** Cidades do mundo (API) ou lista local do projeto */
  searchScope?: 'global' | 'local'
}

export function PlaceSuggestInput({
  id,
  name,
  value,
  onChange,
  placeholder = '',
  hasError = false,
  searchScope = 'local',
}: PlaceSuggestInputProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const moveCaretToEnd = useRef(false)
  const fetchGenerationRef = useRef(0)
  const listId = useId()
  const [dismissedValue, setDismissedValue] = useState<string | null>(null)
  const [cycle, setCycle] = useState(0)
  const [remoteCandidates, setRemoteCandidates] = useState<string[]>([])
  const [focused, setFocused] = useState(false)

  const dismissed = dismissedValue === value
  const localCandidates = dismissed ? [] : suggestCities(value)
  const mergedCandidates =
    searchScope === 'global' ? mergeCityCandidates(localCandidates, remoteCandidates) : localCandidates
  const matches = dismissed
    ? []
  : searchScope === 'global'
    ? citiesForInlineCompletion(mergedCandidates, value)
    : localCandidates
  const visibleMatches = matches.slice(0, LIST_LIMIT)
  const matchIndex = matches.length > 0 ? cycle % matches.length : 0
  const suggestion = matches.length > 0 ? matches[matchIndex] : null
  const rest = suggestion ? cityCompletionRest(suggestion, value) : null
  const completedPrefix = suggestion && rest ? suggestion.slice(0, suggestion.length - rest.length) : ''
  const suggestionId = `${id}-suggestion`
  const showList = focused && visibleMatches.length > 0 && !dismissed

  useEffect(() => {
    if (searchScope !== 'global' || dismissed || !value.trim()) return

    const query = value.trim()
    const generation = ++fetchGenerationRef.current
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      void searchCitiesGlobal(query, controller.signal)
        .then((results) => {
          if (controller.signal.aborted || generation !== fetchGenerationRef.current) return
          setRemoteCandidates(results)
        })
        .catch(() => {
          if (controller.signal.aborted || generation !== fetchGenerationRef.current) return
          setRemoteCandidates([])
        })
    }, 150)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [value, dismissed, searchScope])

  useEffect(() => {
    if (!showList) return
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setFocused(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [showList])

  useEffect(() => {
    if (!moveCaretToEnd.current || !inputRef.current) return
    const end = inputRef.current.value.length
    inputRef.current.setSelectionRange(end, end)
    moveCaretToEnd.current = false
  }, [value])

  const emitValue = (next: string) => {
    onChange({ target: { name, value: next } } as ChangeEvent<HTMLInputElement>)
  }

  const selectCity = (city: string) => {
    moveCaretToEnd.current = true
    setDismissedValue(null)
    emitValue(city)
    setFocused(false)
    inputRef.current?.focus()
  }

  const acceptSuggestion = () => {
    if (!suggestion) return
    selectCity(suggestion)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      if (dismissed || !suggestion) return
      event.preventDefault()
      setDismissedValue(value)
      return
    }

    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && matches.length > 0) {
      event.preventDefault()
      const direction = event.key === 'ArrowDown' ? 1 : -1
      setCycle((current) => (current + direction + matches.length) % matches.length)
      return
    }

    if (!suggestion) return

    if (event.key === 'ArrowRight') {
      const input = inputRef.current
      const atEnd = input !== null
        && input.selectionStart === value.length
        && input.selectionEnd === value.length
      if (!atEnd) return
      event.preventDefault()
      acceptSuggestion()
      return
    }

    if (event.key === 'Tab') {
      acceptSuggestion()
      return
    }

    if (event.key === 'Enter') {
      event.preventDefault()
      acceptSuggestion()
    }
  }

  return (
    <div
      ref={rootRef}
      className={`place-suggest${rest ? ' has-completion' : ''}${showList ? ' is-open' : ''}`}
    >
      <input
        ref={inputRef}
        type="text"
        id={id}
        className={`form-input${hasError ? ' error' : ''}`}
        name={name}
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showList}
        aria-controls={showList ? listId : suggestion ? suggestionId : undefined}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          window.setTimeout(() => {
            if (!rootRef.current?.contains(document.activeElement)) setFocused(false)
          }, 0)
        }}
        onChange={(event) => {
          const next = event.target.value
          if (dismissedValue !== null && dismissedValue !== next) setDismissedValue(null)
          if (searchScope === 'global' && !next.trim()) setRemoteCandidates([])
          setCycle(0)
          onChange(event)
        }}
        onKeyDown={handleKeyDown}
      />
      {rest && (
        <span className="place-suggest-ghost" aria-hidden="true">
          <span className="place-suggest-ghost-typed">{completedPrefix}</span>
          <span className="place-suggest-ghost-rest">{rest}</span>
        </span>
      )}
      {showList && (
        <ul id={listId} className="place-suggest-list" role="listbox" aria-label="Cidades sugeridas">
          {visibleMatches.map((city, index) => (
            <li key={city} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={index === matchIndex}
                className={`place-suggest-option${index === matchIndex ? ' is-active' : ''}`}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => selectCity(city)}
              >
                {city}
              </button>
            </li>
          ))}
        </ul>
      )}
      <span className="visually-hidden" id={suggestionId}>
        {suggestion ? `Sugestão de cidade: ${suggestion}. Pressione Tab ou Enter para completar.` : ''}
      </span>
    </div>
  )
}