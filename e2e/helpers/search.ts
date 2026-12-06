import type { Page } from '@playwright/test'

export type SearchModeId =
  | 'flights'
  | 'hotels'
  | 'rent'
  | 'tours'
  | 'bars'
  | 'restaurants'

export interface SearchModeConfig {
  id: SearchModeId
  label: string
  submitLabel: string
  resultsPattern: RegExp
}

export const SEARCH_MODES: SearchModeConfig[] = [
  { id: 'flights', label: 'Voos', submitLabel: 'Buscar Voos', resultsPattern: /Voos Encontrados/i },
  { id: 'hotels', label: 'Hotéis', submitLabel: 'Buscar Hotéis', resultsPattern: /Hotéis Encontrados/i },
  { id: 'rent', label: 'Rent', submitLabel: 'Buscar Veículos', resultsPattern: /Busca de Rent registrada/i },
  { id: 'tours', label: 'Passeios', submitLabel: 'Buscar Passeios', resultsPattern: /Busca de Passeios registrada/i },
  { id: 'bars', label: 'Bares', submitLabel: 'Buscar Bares', resultsPattern: /Busca de Bares registrada/i },
  {
    id: 'restaurants',
    label: 'Restaurantes',
    submitLabel: 'Buscar Restaurantes',
    resultsPattern: /Busca de Restaurantes registrada/i,
  },
]

/** ISO date N days from today (local calendar). */
export function addDaysISO(days: number): string {
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

export async function dismissCookieBanner(page: Page): Promise<void> {
  const accept = page.getByRole('button', { name: /^(Aceitar|Accept all|Accept|Concordo|OK)$/i })
  if (await accept.first().isVisible({ timeout: 2000 }).catch(() => false)) {
    await accept.first().click()
  }
}

export async function selectBookingTab(page: Page, label: string): Promise<void> {
  await page.getByRole('tab', { name: new RegExp(label, 'i') }).click()
}

export async function fillBookingSearch(page: Page, mode: SearchModeId): Promise<void> {
  const start = addDaysISO(14)
  const end = addDaysISO(17)

  switch (mode) {
    case 'flights':
      await page.locator('#booking-origem').fill('GRU')
      await page.locator('#booking-destino').fill('RIO')
      await page.locator('#booking-dataIda').fill(start)
      await page.locator('#booking-passageiros').click()
      await page.getByRole('option', { name: /1 passageiro/i }).click()
      break
    case 'hotels':
      await page.locator('#booking-hotel-destino').fill('Rio de Janeiro')
      await page.locator('#booking-checkin').fill(start)
      await page.locator('#booking-checkout').fill(end)
      break
    case 'rent':
      await page.locator('#booking-rent-retirada').fill('Aeroporto GRU')
      await page.locator('#booking-rent-devolucao').fill('Aeroporto GRU')
      await page.locator('#booking-rent-dataRetirada').fill(start)
      await page.locator('#booking-rent-dataDevolucao').fill(end)
      break
    case 'tours':
      await page.locator('#booking-tour-destino').fill('Foz do Iguaçu')
      await page.locator('#booking-tour-data').fill(start)
      break
    case 'bars':
      await page.locator('#booking-bar-local').fill('Vila Madalena, São Paulo')
      await page.locator('#booking-bar-data').fill(start)
      break
    case 'restaurants':
      await page.locator('#booking-restaurant-local').fill('Copacabana, Rio de Janeiro')
      await page.locator('#booking-restaurant-data').fill(start)
      break
  }
}

export async function fillHomeSearch(page: Page, mode: SearchModeId): Promise<void> {
  const start = addDaysISO(21)
  const end = addDaysISO(24)

  await page.locator(`#search-tab-${mode}`).click()

  switch (mode) {
    case 'flights':
      await page.locator('#flight-origem').fill('CGH')
      await page.locator('#flight-destino').fill('BSB')
      await page.locator('#flight-dataIda').fill(start)
      await page.locator('#flight-passageiros').click()
      await page.getByRole('option', { name: /1 passageiro/i }).click()
      break
    case 'hotels':
      await page.locator('#hotel-destino').fill('Lisboa')
      await page.locator('#hotel-checkin').fill(start)
      await page.locator('#hotel-checkout').fill(end)
      break
    case 'rent':
      await page.locator('#rent-retirada').fill('Congonhas')
      await page.locator('#rent-devolucao').fill('Brasília')
      await page.locator('#rent-dataRetirada').fill(start)
      await page.locator('#rent-dataDevolucao').fill(end)
      break
    case 'tours':
      await page.locator('#tour-destino').fill('Salvador')
      await page.locator('#tour-data').fill(start)
      break
    case 'bars':
      await page.locator('#bar-local').fill('Pinheiros, São Paulo')
      await page.locator('#bar-data').fill(start)
      break
    case 'restaurants':
      await page.locator('#restaurant-local').fill('Leblon, Rio de Janeiro')
      await page.locator('#restaurant-data').fill(start)
      break
  }
}