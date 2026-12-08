import { test, expect } from '@playwright/test'
import {
  SEARCH_MODES,
  dismissCookieBanner,
  fillBookingSearch,
  fillHomeSearch,
  selectBookingTab,
  type SearchModeId,
} from './helpers/search'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const boot = 'voemais-test-boot'
    if (!sessionStorage.getItem(boot)) {
      localStorage.removeItem('voemais_auth')
      localStorage.removeItem('voemais_token')
      localStorage.removeItem('voemais_accounts')
      sessionStorage.removeItem('voemais_auth')
      sessionStorage.removeItem('voemais_token')
      sessionStorage.setItem(boot, '1')
    }
  })
})

test.describe('Fluxos E2E de busca — página Reservas', () => {
  for (const mode of SEARCH_MODES) {
    test(`aba ${mode.label}: validação e busca com resultados`, async ({ page }) => {
      await page.goto(`/reservas?tipo=${mode.id}`)
      await expect(page.getByRole('heading', { name: /Reserve sua/i })).toBeVisible()

      if (mode.id !== 'flights') {
        await selectBookingTab(page, mode.label)
      }

      const submit = page.getByRole('button', { name: mode.submitLabel })
      await submit.click()

      if (mode.id === 'flights') {
        await expect(page.getByText('Data de ida é obrigatória')).toBeVisible()
      } else if (mode.id === 'hotels') {
        await expect(page.getByText('Check-in é obrigatório')).toBeVisible()
      } else if (mode.id === 'rent') {
        await expect(page.getByText('Local de retirada é obrigatório')).toBeVisible()
      } else if (mode.id === 'tours') {
        await expect(page.getByText('Destino é obrigatório')).toBeVisible()
      } else {
        await expect(page.getByText('Cidade ou bairro é obrigatório')).toBeVisible()
      }

      await fillBookingSearch(page, mode.id)
      await submit.click()

      await expect(page.getByText(mode.resultsPattern)).toBeVisible({ timeout: 15000 })

      if (mode.id === 'flights') {
        await expect(page.locator('.flight-card').first()).toBeVisible()
        await expect(page.locator('.status-badge.active')).toContainText(/\d+/)
      }
      if (mode.id === 'hotels') {
        await expect(page.locator('.hotel-card').first()).toBeVisible()
      }
    })
  }

  test('query ?tipo= abre a aba correta', async ({ page }) => {
    const modes: SearchModeId[] = ['hotels', 'rent', 'tours', 'bars', 'restaurants']
    for (const id of modes) {
      await page.goto(`/reservas?tipo=${id}`)
      const tab = SEARCH_MODES.find((m) => m.id === id)!
      await expect(page.getByRole('tab', { name: new RegExp(tab.label, 'i') })).toHaveAttribute(
        'aria-selected',
        'true',
      )
    }
  })
})

test.describe('Fluxos E2E de busca — Home para Reservas', () => {
  for (const mode of SEARCH_MODES) {
    test(`home → reservas (${mode.label})`, async ({ page }) => {
      await page.goto('/')
      await dismissCookieBanner(page)

      await fillHomeSearch(page, mode.id)
      await page.getByRole('button', { name: mode.submitLabel }).click()

      await expect(page).toHaveURL(/\/reservas/)
      await expect(page.getByText(mode.resultsPattern)).toBeVisible({ timeout: 20000 })
    })
  }
})

test.describe('Atalhos de serviço no rodapé', () => {
  test('links de serviço levam à busca na aba certa', async ({ page }) => {
    await page.goto('/')
    await dismissCookieBanner(page)

    const rentLink = page.locator('footer a[href*="tipo=rent"]').first()
    await rentLink.scrollIntoViewIfNeeded()
    await rentLink.click()

    await expect(page).toHaveURL(/tipo=rent/)
    await expect(page.locator('#busca')).toBeVisible()
    await expect(page.locator('#search-tab-rent')).toHaveAttribute('aria-selected', 'true')
  })
})