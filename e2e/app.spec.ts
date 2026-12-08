import { test, expect, type Page } from '@playwright/test'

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

test.describe('Home Page', () => {
  test('should load homepage with correct title', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/Voe Mais/)
    await expect(page.locator('h1')).toBeVisible()
  })

  test('should have skip link and main content', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('#main-content')).toBeVisible()
  })

  test('should navigate to login page', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Entrar' }).first().click()
    await expect(page).toHaveURL(/\/login/)
    await expect(page.getByRole('heading', { name: /Bem-vindo de volta/i })).toBeVisible()
  })

  test('should show planos section', async ({ page }) => {
    await page.goto('/#planos')
    await expect(page.locator('#planos')).toBeVisible()
    await expect(page.getByRole('heading', { name: /Escolha seu Plano/i })).toBeVisible()
  })

  test('home search box keeps stable control and panel height across tabs', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto('/#busca')
    const accept = page.getByRole('button', { name: 'Aceitar' })
    if (await accept.isVisible()) await accept.click()

    const tabs = [/Voos/i, /Hotéis/i, /Carros/i, /Passeios/i, /Bares/i, /Restaurantes/i]
    const heights: { control: number; grid: number; footer: number }[] = []

    for (const tab of tabs) {
      await page.getByRole('tab', { name: tab }).click()
      const metrics = await page.evaluate(() => {
        const root = document.querySelector('#busca')
        const grid = root?.querySelector('.search-box-grid')
        const footer =
          root?.querySelector('.flight-search-footer') ?? root?.querySelector('.search-box-actions')
        const control = root?.querySelector('.form-input, .form-select, .passengers-select-trigger')
        return {
          control: control?.getBoundingClientRect().height ?? 0,
          grid: grid?.getBoundingClientRect().height ?? 0,
          footer: footer?.getBoundingClientRect().height ?? 0,
        }
      })
      heights.push(metrics)
    }

    const controlHeights = heights.map((h) => h.control)
    const gridHeights = heights.map((h) => h.grid)
    const footerHeights = heights.map((h) => h.footer)
    const spread = (values: number[]) => Math.max(...values) - Math.min(...values)

    expect(spread(controlHeights)).toBeLessThanOrEqual(1)
    expect(spread(gridHeights)).toBeLessThanOrEqual(2)
    expect(spread(footerHeights)).toBeLessThanOrEqual(2)
  })

  test('should load fale conosco page', async ({ page }) => {
    await page.goto('/contato')
    await expect(page).toHaveURL(/\/contato/)
    await expect(page.getByRole('heading', { name: /Fale Conosco/i, level: 1 })).toBeVisible()
    await expect(page.getByRole('button', { name: /Enviar Mensagem/i })).toBeVisible()
  })
})

async function acceptLegalIfPresent(page: Page) {
  const accept = page.getByRole('button', { name: 'Aceitar' })
  if (await accept.isVisible()) await accept.click()
}

async function fillCadastroForm(page: Page) {
  await page.locator('#nome').fill('Ana')
  await page.locator('#sobrenome').fill('Costa')
  await page.locator('#email').fill('ana.costa@email.com')
  await page.locator('#telefone').fill('81999998888')
  await page.locator('#cpf').fill('52998224725')
  await page.locator('#dataNascimento').fill('1992-04-18')
  await page.locator('#genero').selectOption('Feminino')
  await page.locator('#senha').fill('senha123')
  await page.locator('#confirmarSenha').fill('senha123')
  await page.getByRole('button', { name: /Próximo/ }).click()
  await page.locator('#cep').fill('5003012')
  await page.locator('#numero').fill('200')
  await page.locator('#logradouro').fill('Rua da Aurora')
  await page.locator('#complemento').fill('Apto 12')
  await page.locator('#bairro').fill('Boa Vista')
  await page.locator('#cidade').fill('Recife')
  await page.locator('#estado').selectOption('PE')
  await page.locator('#plano').selectOption('plus')
  await page.locator('input[name="termos"]').check()
}

test.describe('Authentication', () => {
  test('should redirect unauthenticated users from dashboard to login', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/\/login/)
  })

  test('should show validation errors on empty login', async ({ page }) => {
    await page.goto('/login')
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(page.getByText('E-mail é obrigatório')).toBeVisible()
  })

  test('should register and open dashboard with form fields', async ({ page }) => {
    await page.goto('/cadastro')
    await acceptLegalIfPresent(page)
    await fillCadastroForm(page)
    await page.getByRole('button', { name: 'Cadastrar' }).click()
    await expect(page).toHaveURL(/\/dashboard/)
    await expect(page.getByRole('heading', { name: 'Ana Costa' })).toBeVisible()
    await expect(page.getByText('ana.costa@email.com').first()).toBeVisible()
    await expect(page.getByText('Rua da Aurora').first()).toBeVisible()
    await expect(page.getByText('Recife').first()).toBeVisible()
    await expect(page.getByText('Prata').first()).toBeVisible()
    await expect(page.getByText('Carlos Silva')).toHaveCount(0)
  })

  test('should login with registered account and open dashboard', async ({ page }) => {
    await page.goto('/cadastro')
    await acceptLegalIfPresent(page)
    await fillCadastroForm(page)
    await page.getByRole('button', { name: 'Cadastrar' }).click()
    await expect(page).toHaveURL(/\/dashboard/)
    await page.getByRole('button', { name: 'Sair' }).click()
    await page.goto('/login')
    await page.getByLabel('E-mail').fill('ana.costa@email.com')
    await page.getByLabel('Senha').fill('senha123')
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(page).toHaveURL(/\/dashboard/)
    await expect(page.getByRole('heading', { name: 'Ana Costa' })).toBeVisible()
  })
})

test.describe('Booking', () => {
  test('should load reservas page', async ({ page }) => {
    await page.goto('/reservas')
    await expect(page.getByRole('heading', { name: /Reserve sua/i })).toBeVisible()
  })

  test('should validate flight search', async ({ page }) => {
    await page.goto('/reservas')
    await page.locator('#booking-dataIda').fill('')
    await page.getByRole('button', { name: /Buscar Voos/i }).click()
    await expect(page.getByText('Data de ida é obrigatória')).toBeVisible()
  })
})

test.describe('SEO', () => {
  test('should have meta description', async ({ page }) => {
    await page.goto('/')
    const description = page.locator('meta[name="description"]')
    await expect(description).toHaveAttribute('content', /Voe Mais/)
  })

  test('should have JSON-LD structured data', async ({ page }) => {
    await page.goto('/')
    const jsonLd = page.locator('script[type="application/ld+json"]')
    await expect(jsonLd).toHaveCount(1)
  })
})

test.describe('Correções da auditoria', () => {
  test('should show a not found page for unknown routes', async ({ page }) => {
    await page.goto('/pagina-inexistente')
    await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible()
    await expect(page).toHaveTitle(/Página não encontrada/)
  })

  test('login and register expose the skip target', async ({ page }) => {
    await page.goto('/login')
    await expect(page.locator('#main-content')).toBeVisible()
    await expect(page).toHaveTitle(/Entrar/)
    await page.goto('/cadastro')
    await expect(page.locator('#main-content')).toBeVisible()
  })

  test('forgot password asks for an email instead of a dead link', async ({ page }) => {
    await page.goto('/login')
    await page.getByRole('button', { name: 'Esqueceu a senha?' }).click()
    await page.getByLabel('E-mail para recuperação').fill('ana@email.com')
    await page.getByRole('button', { name: 'Enviar instruções' }).click()
    await expect(page.getByRole('status')).toContainText('ana@email.com')
  })

  test('destinos em destaque: foto do Rio coerente e CTA de hotel preenche destino', async ({ page }) => {
    await page.goto('/#ofertas')
    await expect(page.getByRole('heading', { name: 'Destinos em destaque', level: 2 })).toBeVisible()

    const rioSpotImg = page.locator('#deals-row-spotlight img[alt*="Pão de Açúcar"]').first()
    await expect(rioSpotImg).toBeVisible()
    const src = await rioSpotImg.getAttribute('src')
    expect(src).toMatch(/rio-spotlight\.jpg/)
    const imgResp = await page.request.get(src!)
    expect(imgResp.status()).toBe(200)

    await page
      .locator('.destination-offer-card')
      .filter({ hasText: 'Porto Atlântico Recife' })
      .getByRole('link', { name: /Ver hotel/i })
      .click()

    await expect(page.locator('#search')).toBeVisible()
    await expect(page.getByRole('button', { name: /Buscar Hotéis/i })).toBeVisible()
    await expect(page.locator('#hotel-destino')).toHaveValue('Recife')
  })

  test('home flight search keeps the criteria on reservas', async ({ page }) => {
    await page.goto('/')
    const accept = page.getByRole('button', { name: 'Aceitar' })
    if (await accept.isVisible()) await accept.click()
    await page.getByLabel('Origem').fill('GRU')
    await page.getByLabel('Destino').fill('Lisboa')
    await page.locator('#flight-dataIda').fill('2026-12-20')
    await page.getByRole('button', { name: 'Buscar Voos' }).click()
    await expect(page).toHaveURL(/\/reservas/)
    await expect(page.locator('#booking-destino')).toHaveValue('Lisboa')
    await expect(page.locator('#booking-dataIda')).toHaveValue('2026-12-20')
    await expect(page.getByRole('heading', { name: /Voos Encontrados/i })).toBeVisible()
  })
})

test.describe('Responsiveness', () => {
  test('mobile menu should toggle', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/')
    await page.getByLabel('Abrir menu').click()
    await expect(page.locator('.header-nav.open')).toBeVisible()
  })
})
