export type SearchMode =
  | 'flights'
  | 'hotels'
  | 'rent'
  | 'tours'
  | 'bars'
  | 'restaurants'

export const SEARCH_TABS: { id: SearchMode; label: string; icon: string; submitLabel: string }[] = [
  { id: 'flights', label: 'Voos', icon: '✈️', submitLabel: 'Buscar Voos' },
  { id: 'hotels', label: 'Hotéis', icon: '🏨', submitLabel: 'Buscar Hotéis' },
  { id: 'rent', label: 'Carros', icon: '🚗', submitLabel: 'Buscar Carros' },
  { id: 'tours', label: 'Passeios', icon: '🗺️', submitLabel: 'Buscar Passeios' },
  { id: 'bars', label: 'Bares', icon: '🍸', submitLabel: 'Buscar Bares' },
  { id: 'restaurants', label: 'Restaurantes', icon: '🍽️', submitLabel: 'Buscar Restaurantes' },
]