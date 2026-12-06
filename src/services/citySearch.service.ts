import {
  cityLabelDedupeKey,
  formatBrazilCityLabel,
  isBrazilCountry,
  primaryCityFromLabel,
  ufFromStateName,
} from '../data/brazilRegions'
import { cityCompletionRest, foldPlace } from '../data/places'

type GeocodingResult = {
  id: number
  name: string
  country?: string
  country_code?: string
  admin1?: string
}

type GeocodingResponse = {
  results?: GeocodingResult[]
}

function displayNameForGeocodingResult(item: GeocodingResult): string {
  if (!item.name) return ''
  if (!isBrazilCountry(item.country, item.country_code) || !item.admin1) {
    return item.name
  }
  const uf = ufFromStateName(item.admin1)
  if (!uf) return item.name
  return formatBrazilCityLabel(item.name, item.admin1, uf)
}

/** Cidades do mundo via Open-Meteo Geocoding (sem chave de API). */
export async function searchCitiesGlobal(query: string, signal?: AbortSignal): Promise<string[]> {
  const trimmed = query.trim()
  if (!trimmed) return []

  const url = new URL('https://geocoding-api.open-meteo.com/v1/search')
  url.searchParams.set('name', trimmed)
  url.searchParams.set('count', '12')
  url.searchParams.set('language', 'pt')
  url.searchParams.set('format', 'json')

  const response = await fetch(url, { signal })
  if (!response.ok) return []

  const data = (await response.json()) as GeocodingResponse
  if (!data.results?.length) return []

  const seen = new Set<string>()
  const names: string[] = []
  for (const item of data.results) {
    const label = displayNameForGeocodingResult(item)
    if (!label) continue
    const key = isBrazilCountry(item.country, item.country_code) && item.admin1
      ? `${foldPlace(item.name)}|${ufFromStateName(item.admin1) ?? foldPlace(item.admin1)}`
      : foldPlace(item.name)
    if (seen.has(key)) continue
    seen.add(key)
    names.push(label)
  }

  return names
}

export function mergeCityCandidates(local: string[], remote: string[]): string[] {
  const byCity = new Map<string, string>()
  for (const label of [...local, ...remote]) {
    const key = cityLabelDedupeKey(label)
    if (!key) continue
    const existing = byCity.get(key)
    if (!existing || label.length > existing.length) byCity.set(key, label)
  }
  return [...byCity.values()]
}

export function citiesForInlineCompletion(candidates: string[], typed: string): string[] {
  const normalized = foldPlace(typed)
  if (!normalized) return []

  const prefixMatches = candidates.filter((city) => {
    const folded = foldPlace(city)
    return folded.startsWith(normalized) && folded !== normalized
  })
  if (prefixMatches.length > 0) return prefixMatches

  const cityPrefixMatches = candidates.filter((city) => {
    const primary = foldPlace(primaryCityFromLabel(city))
    return primary.startsWith(normalized) && primary !== normalized
  })
  if (cityPrefixMatches.length > 0) return cityPrefixMatches

  return candidates.filter((city) => cityCompletionRest(city, typed) !== null)
}