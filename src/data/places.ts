import {
  labelForKnownBrazilianCity,
  primaryCityFromLabel,
} from './brazilRegions'

export type Place = {
  code: string | null
  city: string
  detail: string
  country: string
  featured?: boolean
  aliases?: string[]
}

export const PLACES: Place[] = [
  { code: 'GRU', city: 'São Paulo', detail: 'Guarulhos', country: 'Brasil', featured: true, aliases: ['sp', 'sampa', 'guarulhos'] },
  { code: 'GIG', city: 'Rio de Janeiro', detail: 'Galeão', country: 'Brasil', featured: true, aliases: ['rj', 'rio', 'galeao'] },
  { code: 'BSB', city: 'Brasília', detail: 'Presidente Juscelino Kubitschek', country: 'Brasil', featured: true, aliases: ['bsb'] },
  { code: 'SSA', city: 'Salvador', detail: 'Deputado Luís Eduardo Magalhães', country: 'Brasil', featured: true },
  { code: 'LIS', city: 'Lisboa', detail: 'Humberto Delgado', country: 'Portugal', featured: true },
  { code: 'MIA', city: 'Miami', detail: 'Miami International', country: 'EUA', featured: true },
  { code: 'JFK', city: 'Nova York', detail: 'John F. Kennedy', country: 'EUA', featured: true, aliases: ['ny', 'nyc', 'new york', 'nova iorque'] },
  { code: 'CDG', city: 'Paris', detail: 'Charles de Gaulle', country: 'França', featured: true },
  { code: 'CGH', city: 'São Paulo', detail: 'Congonhas', country: 'Brasil', aliases: ['congonhas'] },
  { code: 'VCP', city: 'Campinas', detail: 'Viracopos', country: 'Brasil', aliases: ['viracopos'] },
  { code: 'SDU', city: 'Rio de Janeiro', detail: 'Santos Dumont', country: 'Brasil', aliases: ['santos dumont', 'sdu'] },
  { code: 'CNF', city: 'Belo Horizonte', detail: 'Confins', country: 'Brasil', aliases: ['bh', 'confins'] },
  { code: 'PLU', city: 'Belo Horizonte', detail: 'Pampulha', country: 'Brasil', aliases: ['pampulha'] },
  { code: 'REC', city: 'Recife', detail: 'Guararapes', country: 'Brasil' },
  { code: 'FOR', city: 'Fortaleza', detail: 'Pinto Martins', country: 'Brasil' },
  { code: 'CWB', city: 'Curitiba', detail: 'Afonso Pena', country: 'Brasil' },
  { code: 'POA', city: 'Porto Alegre', detail: 'Salgado Filho', country: 'Brasil' },
  { code: 'FLN', city: 'Florianópolis', detail: 'Hercílio Luz', country: 'Brasil', aliases: ['floripa'] },
  { code: 'MAO', city: 'Manaus', detail: 'Eduardo Gomes', country: 'Brasil' },
  { code: 'BEL', city: 'Belém', detail: 'Val de Cans', country: 'Brasil' },
  { code: 'NAT', city: 'Natal', detail: 'Aluízio Alves', country: 'Brasil' },
  { code: 'MCZ', city: 'Maceió', detail: 'Zumbi dos Palmares', country: 'Brasil' },
  { code: 'AJU', city: 'Aracaju', detail: 'Santa Maria', country: 'Brasil' },
  { code: 'SLZ', city: 'São Luís', detail: 'Marechal Cunha Machado', country: 'Brasil' },
  { code: 'JPA', city: 'João Pessoa', detail: 'Presidente Castro Pinto', country: 'Brasil' },
  { code: 'THE', city: 'Teresina', detail: 'Senador Petrônio Portella', country: 'Brasil' },
  { code: 'VIX', city: 'Vitória', detail: 'Eurico de Aguiar Salles', country: 'Brasil' },
  { code: 'CGB', city: 'Cuiabá', detail: 'Marechal Rondon', country: 'Brasil' },
  { code: 'CGR', city: 'Campo Grande', detail: 'Internacional', country: 'Brasil' },
  { code: 'GYN', city: 'Goiânia', detail: 'Santa Genoveva', country: 'Brasil' },
  { code: 'IGU', city: 'Foz do Iguaçu', detail: 'Cataratas', country: 'Brasil', aliases: ['iguacu', 'cataratas'] },
  { code: 'BPS', city: 'Porto Seguro', detail: 'Porto Seguro', country: 'Brasil' },
  { code: 'NVT', city: 'Navegantes', detail: 'Ministro Victor Konder', country: 'Brasil', aliases: ['balneario', 'camboriu'] },
  { code: 'LDB', city: 'Londrina', detail: 'Governador José Richa', country: 'Brasil' },
  { code: 'RAO', city: 'Ribeirão Preto', detail: 'Leite Lopes', country: 'Brasil' },
  { code: 'UDI', city: 'Uberlândia', detail: 'Ten. Cel. Av. César Bombonato', country: 'Brasil' },
  { code: 'JOI', city: 'Joinville', detail: 'Lauro Carneiro de Loyola', country: 'Brasil' },
  { code: 'PMW', city: 'Palmas', detail: 'Brigadeiro Lysias Rodrigues', country: 'Brasil' },
  { code: 'PVH', city: 'Porto Velho', detail: 'Governador Jorge Teixeira', country: 'Brasil' },
  { code: 'RBR', city: 'Rio Branco', detail: 'Plácido de Castro', country: 'Brasil' },
  { code: 'MCP', city: 'Macapá', detail: 'Alberto Alcolumbre', country: 'Brasil' },
  { code: 'BVB', city: 'Boa Vista', detail: 'Atlas Brasil Cantanhede', country: 'Brasil' },
  { code: 'FEN', city: 'Fernando de Noronha', detail: 'Fernando de Noronha', country: 'Brasil', aliases: ['noronha'] },
  { code: null, city: 'Gramado', detail: 'Serra Gaúcha', country: 'Brasil', aliases: ['serra gaucha'] },
  { code: null, city: 'Jericoacoara', detail: 'Litoral do Ceará', country: 'Brasil', aliases: ['jeri'] },
  { code: null, city: 'Bonito', detail: 'Mato Grosso do Sul', country: 'Brasil' },
  { code: null, city: 'Paraty', detail: 'Costa Verde', country: 'Brasil' },
  { code: null, city: 'Búzios', detail: 'Região dos Lagos', country: 'Brasil', aliases: ['arraial', 'buzios'] },
  { code: 'EWR', city: 'Nova York', detail: 'Newark', country: 'EUA', aliases: ['newark'] },
  { code: 'MCO', city: 'Orlando', detail: 'Orlando International', country: 'EUA' },
  { code: 'LAX', city: 'Los Angeles', detail: 'Los Angeles International', country: 'EUA' },
  { code: 'ORD', city: 'Chicago', detail: "O'Hare", country: 'EUA' },
  { code: 'CUN', city: 'Cancún', detail: 'Cancún International', country: 'México', aliases: ['cancun'] },
  { code: 'MEX', city: 'Cidade do México', detail: 'Benito Juárez', country: 'México' },
  { code: 'EZE', city: 'Buenos Aires', detail: 'Ezeiza', country: 'Argentina', aliases: ['bue'] },
  { code: 'AEP', city: 'Buenos Aires', detail: 'Aeroparque', country: 'Argentina' },
  { code: 'MVD', city: 'Montevidéu', detail: 'Carrasco', country: 'Uruguai', aliases: ['montevideo'] },
  { code: 'SCL', city: 'Santiago', detail: 'Arturo Merino Benítez', country: 'Chile' },
  { code: 'BOG', city: 'Bogotá', detail: 'El Dorado', country: 'Colômbia', aliases: ['bogota'] },
  { code: 'LIM', city: 'Lima', detail: 'Jorge Chávez', country: 'Peru' },
  { code: 'OPO', city: 'Porto', detail: 'Francisco Sá Carneiro', country: 'Portugal' },
  { code: 'MAD', city: 'Madri', detail: 'Barajas', country: 'Espanha', aliases: ['madrid'] },
  { code: 'BCN', city: 'Barcelona', detail: 'El Prat', country: 'Espanha' },
  { code: 'FCO', city: 'Roma', detail: 'Fiumicino', country: 'Itália', aliases: ['rome', 'roma'] },
  { code: 'MXP', city: 'Milão', detail: 'Malpensa', country: 'Itália', aliases: ['milao', 'milan'] },
  { code: 'LHR', city: 'Londres', detail: 'Heathrow', country: 'Reino Unido', aliases: ['london', 'londres'] },
  { code: 'AMS', city: 'Amsterdã', detail: 'Schiphol', country: 'Holanda', aliases: ['amsterdam'] },
  { code: 'FRA', city: 'Frankfurt', detail: 'Frankfurt', country: 'Alemanha' },
  { code: 'DXB', city: 'Dubai', detail: 'Dubai International', country: 'Emirados Árabes' },
  { code: 'NRT', city: 'Tóquio', detail: 'Narita', country: 'Japão', aliases: ['tokyo', 'toquio'] },
  { code: 'YYZ', city: 'Toronto', detail: 'Pearson', country: 'Canadá' },
]

export function foldPlace(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
}

function uniqueCities(): string[] {
  const seen = new Set<string>()
  const cities: string[] = []
  for (const place of PLACES) {
    const key = foldPlace(place.city)
    if (seen.has(key)) continue
    seen.add(key)
    cities.push(place.city)
  }
  return cities
}

/** Cidades cujo nome começa com o que foi digitado. Não sugere aeroporto nem sigla. */
export function suggestCities(query: string): string[] {
  const normalized = foldPlace(query)
  if (!normalized) return []
  return uniqueCities()
    .filter((city) => {
      const folded = foldPlace(city)
      return folded.startsWith(normalized) && folded !== normalized
    })
    .map((city) => labelForKnownBrazilianCity(city))
}

/** Trecho final da cidade que ainda não foi digitado, para completar dentro do campo. */
export function cityCompletionRest(city: string, typed: string): string | null {
  const target = foldPlace(typed)
  if (!target) return null
  let built = ''
  for (let i = 0; i < city.length; i++) {
    built += city[i]
    const folded = foldPlace(built)
    if (folded === target) {
      const rest = city.slice(i + 1)
      return rest || null
    }
    if (folded.length > target.length || !target.startsWith(folded)) return null
  }
  return null
}

export function resolveAirportCode(value: string, fallback = ''): string {
  const clean = value.trim()
  if (!clean) return fallback
  const inParens = clean.match(/\(([A-Za-z]{3})\)/)
  if (inParens) return inParens[1].toUpperCase()
  if (/^[A-Za-z]{3}$/.test(clean)) return clean.toUpperCase()

  const query = foldPlace(primaryCityFromLabel(clean))
  const exact = PLACES.find((place) => place.code && (
    foldPlace(place.city) === query
    || foldPlace(place.detail) === query
    || foldPlace(place.code) === query
  ))
  return exact?.code ?? clean.slice(0, 3).toUpperCase()
}
