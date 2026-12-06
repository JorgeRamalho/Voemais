function foldPlace(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
}

/** UF a partir do nome do estado (ex.: Paraná → PR). */
const UF_BY_STATE_NAME: Record<string, string> = {
  [foldPlace('Acre')]: 'AC',
  [foldPlace('Alagoas')]: 'AL',
  [foldPlace('Amapá')]: 'AP',
  [foldPlace('Amazonas')]: 'AM',
  [foldPlace('Bahia')]: 'BA',
  [foldPlace('Ceará')]: 'CE',
  [foldPlace('Distrito Federal')]: 'DF',
  [foldPlace('Espírito Santo')]: 'ES',
  [foldPlace('Goiás')]: 'GO',
  [foldPlace('Maranhão')]: 'MA',
  [foldPlace('Mato Grosso')]: 'MT',
  [foldPlace('Mato Grosso do Sul')]: 'MS',
  [foldPlace('Minas Gerais')]: 'MG',
  [foldPlace('Pará')]: 'PA',
  [foldPlace('Paraíba')]: 'PB',
  [foldPlace('Paraná')]: 'PR',
  [foldPlace('Pernambuco')]: 'PE',
  [foldPlace('Piauí')]: 'PI',
  [foldPlace('Rio de Janeiro')]: 'RJ',
  [foldPlace('Rio Grande do Norte')]: 'RN',
  [foldPlace('Rio Grande do Sul')]: 'RS',
  [foldPlace('Rondônia')]: 'RO',
  [foldPlace('Roraima')]: 'RR',
  [foldPlace('Santa Catarina')]: 'SC',
  [foldPlace('São Paulo')]: 'SP',
  [foldPlace('Sergipe')]: 'SE',
  [foldPlace('Tocantins')]: 'TO',
}

/** Capitais / cidades da lista local com estado e UF fixos. */
const REGION_BY_CITY: Record<string, { state: string; uf: string }> = {
  [foldPlace('São Paulo')]: { state: 'São Paulo', uf: 'SP' },
  [foldPlace('Rio de Janeiro')]: { state: 'Rio de Janeiro', uf: 'RJ' },
  [foldPlace('Brasília')]: { state: 'Distrito Federal', uf: 'DF' },
  [foldPlace('Salvador')]: { state: 'Bahia', uf: 'BA' },
  [foldPlace('Campinas')]: { state: 'São Paulo', uf: 'SP' },
  [foldPlace('Belo Horizonte')]: { state: 'Minas Gerais', uf: 'MG' },
  [foldPlace('Recife')]: { state: 'Pernambuco', uf: 'PE' },
  [foldPlace('Fortaleza')]: { state: 'Ceará', uf: 'CE' },
  [foldPlace('Curitiba')]: { state: 'Paraná', uf: 'PR' },
  [foldPlace('Porto Alegre')]: { state: 'Rio Grande do Sul', uf: 'RS' },
  [foldPlace('Florianópolis')]: { state: 'Santa Catarina', uf: 'SC' },
  [foldPlace('Manaus')]: { state: 'Amazonas', uf: 'AM' },
  [foldPlace('Belém')]: { state: 'Pará', uf: 'PA' },
  [foldPlace('Natal')]: { state: 'Rio Grande do Norte', uf: 'RN' },
  [foldPlace('Maceió')]: { state: 'Alagoas', uf: 'AL' },
  [foldPlace('Aracaju')]: { state: 'Sergipe', uf: 'SE' },
  [foldPlace('São Luís')]: { state: 'Maranhão', uf: 'MA' },
  [foldPlace('João Pessoa')]: { state: 'Paraíba', uf: 'PB' },
  [foldPlace('Teresina')]: { state: 'Piauí', uf: 'PI' },
  [foldPlace('Vitória')]: { state: 'Espírito Santo', uf: 'ES' },
  [foldPlace('Cuiabá')]: { state: 'Mato Grosso', uf: 'MT' },
  [foldPlace('Campo Grande')]: { state: 'Mato Grosso do Sul', uf: 'MS' },
  [foldPlace('Goiânia')]: { state: 'Goiás', uf: 'GO' },
  [foldPlace('Foz do Iguaçu')]: { state: 'Paraná', uf: 'PR' },
  [foldPlace('Porto Seguro')]: { state: 'Bahia', uf: 'BA' },
  [foldPlace('Navegantes')]: { state: 'Santa Catarina', uf: 'SC' },
  [foldPlace('Londrina')]: { state: 'Paraná', uf: 'PR' },
  [foldPlace('Ribeirão Preto')]: { state: 'São Paulo', uf: 'SP' },
  [foldPlace('Uberlândia')]: { state: 'Minas Gerais', uf: 'MG' },
  [foldPlace('Joinville')]: { state: 'Santa Catarina', uf: 'SC' },
  [foldPlace('Palmas')]: { state: 'Tocantins', uf: 'TO' },
  [foldPlace('Porto Velho')]: { state: 'Rondônia', uf: 'RO' },
  [foldPlace('Rio Branco')]: { state: 'Acre', uf: 'AC' },
  [foldPlace('Macapá')]: { state: 'Amapá', uf: 'AP' },
  [foldPlace('Boa Vista')]: { state: 'Roraima', uf: 'RR' },
  [foldPlace('Fernando de Noronha')]: { state: 'Pernambuco', uf: 'PE' },
  [foldPlace('Gramado')]: { state: 'Rio Grande do Sul', uf: 'RS' },
  [foldPlace('Jericoacoara')]: { state: 'Ceará', uf: 'CE' },
  [foldPlace('Bonito')]: { state: 'Mato Grosso do Sul', uf: 'MS' },
  [foldPlace('Paraty')]: { state: 'Rio de Janeiro', uf: 'RJ' },
  [foldPlace('Búzios')]: { state: 'Rio de Janeiro', uf: 'RJ' },
}

export function ufFromStateName(stateName: string): string | null {
  return UF_BY_STATE_NAME[foldPlace(stateName)] ?? null
}

export function isBrazilCountry(country?: string, countryCode?: string): boolean {
  if (countryCode?.toUpperCase() === 'BR') return true
  if (!country) return false
  const folded = foldPlace(country)
  return folded === 'brasil' || folded === 'brazil'
}

/** Ex.: Curitiba - Paraná - PR */
export function formatBrazilCityLabel(city: string, stateName: string, uf?: string | null): string {
  const sigla = uf ?? ufFromStateName(stateName)
  if (!sigla) return city
  return `${city} - ${stateName} - ${sigla}`
}

export function labelForKnownBrazilianCity(cityName: string): string {
  const region = REGION_BY_CITY[foldPlace(cityName)]
  if (!region) return cityName
  return formatBrazilCityLabel(cityName, region.state, region.uf)
}

/** Primeiro trecho antes de " - " (nome da cidade). */
export function primaryCityFromLabel(value: string): string {
  const trimmed = value.trim()
  const sep = trimmed.indexOf(' - ')
  return sep >= 0 ? trimmed.slice(0, sep).trim() : trimmed
}

export function cityLabelDedupeKey(label: string): string {
  return foldPlace(primaryCityFromLabel(label))
}