import { test, expect } from '@playwright/test'

/** Sites de referência do mercado brasileiro — varredura de busca de voos/passagens. */
const TRAVEL_SITES = [
  {
    id: 'decolar',
    name: 'Decolar.com',
    url: 'https://www.decolar.com',
    hostPattern: /decolar\.com/i,
    searchHints: /voos?|passagens?|hot[eé]is|pacotes|buscar|origem|destino/i,
  },
  {
    id: 'gol',
    name: 'GOL Linhas Aéreas',
    url: 'https://www.voegol.com.br',
    hostPattern: /voegol\.com|gol\.com/i,
    searchHints: /voos?|passagens?|buscar|origem|destino|comprar/i,
  },
  {
    id: 'azul',
    name: 'Azul Linhas Aéreas',
    url: 'https://www.voeazul.com.br',
    hostPattern: /voeazul\.com|azul\.com/i,
    searchHints: /voos?|passagens?|buscar|origem|destino|reserv/i,
  },
  {
    id: 'latam',
    name: 'LATAM Airlines',
    url: 'https://www.latamairlines.com/br/pt',
    hostPattern: /latam/i,
    searchHints: /voos?|passagens?|flight|buscar|origem|destino|reserv/i,
  },
] as const

const ANTI_BOT_PATTERN =
  /unusual activity|temporarily restricted|access is temporarily|não é um robô|verify you are human|cloudflare/i

async function tryDismissConsent(page: import('@playwright/test').Page): Promise<void> {
  const candidates = [
    page.getByRole('button', { name: /aceitar todos|aceitar|concordo|continuar|ok/i }),
    page.getByRole('button', { name: /accept all|accept|agree|continue/i }),
    page.locator('#onetrust-accept-btn-handler, [data-testid*="cookie"] button'),
  ]
  for (const locator of candidates) {
    const first = locator.first()
    if (await first.isVisible({ timeout: 1500 }).catch(() => false)) {
      await first.click({ timeout: 5000 }).catch(() => undefined)
      break
    }
  }
}

test.describe('Varredura — portais de busca de viagens (externos)', () => {
  for (const site of TRAVEL_SITES) {
    test(`${site.name}: carrega e expõe interface de busca`, async ({ page }) => {
      test.setTimeout(120_000)

      const response = await page.goto(site.url, {
        waitUntil: 'domcontentloaded',
        timeout: 90_000,
      })

      const status = response?.status() ?? 0
      await tryDismissConsent(page)

      const title = await page.title()
      const bodyText = await page.locator('body').innerText({ timeout: 30_000 }).catch(() => '')

      const antiBot = ANTI_BOT_PATTERN.test(bodyText) || status === 403 || status === 401
      if (antiBot) {
        test.info().annotations.push({
          type: 'anti-bot',
          description: `${site.name}: acesso automatizado bloqueado (HTTP ${status}). Varredura registrou o bloqueio — rode com navegador real se precisar validar o formulário.`,
        })
        expect.soft(status, `HTTP ${site.name}`).toBeLessThan(500)
        return
      }

      expect(response, `resposta HTTP para ${site.url}`).not.toBeNull()
      expect(status, `status HTTP ${site.name}`).toBeLessThan(400)
      await expect(page).toHaveURL(site.hostPattern, { timeout: 30_000 })
      expect(title.length).toBeGreaterThan(0)
      expect(bodyText).toMatch(site.searchHints)

      const interactiveCount =
        (await page.locator('input, button, select, [role="combobox"], [role="search"]').count()) +
        (await page.locator('a[href*="passagem"], a[href*="voo"], a[href*="flight"]').count())

      expect(
        interactiveCount,
        `${site.name} deve ter campos ou links de busca (encontrados: ${interactiveCount})`,
      ).toBeGreaterThan(0)

      test.info().annotations.push({
        type: 'scan',
        description: `${site.name} | HTTP ${status} | título: ${title.slice(0, 80)} | elementos de busca: ${interactiveCount}`,
      })
    })
  }
})