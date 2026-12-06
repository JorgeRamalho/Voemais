import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const boot = 'voemais-test-boot'
    if (!sessionStorage.getItem(boot)) {
      localStorage.removeItem('voemais_auth')
      localStorage.removeItem('voemais_token')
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

  test('should load fale conosco page', async ({ page }) => {
    await page.goto('/contato')
    await expect(page).toHaveURL(/\/contato/)
    await expect(page.getByRole('heading', { name: /Fale Conosco/i, level: 1 })).toBeVisible()
    await expect(page.getByRole('button', { name: /Enviar Mensagem/i })).toBeVisible()
  })
})

test.describe('Authentication', () => {
  test('should redirect unauthenticated users from dashboard', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/\/login/)
  })

  test('should login and access dashboard', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('E-mail').fill('teste@email.com')
    await page.getByLabel('Senha').fill('senha123')
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(page).toHaveURL(/\/dashboard/)
    await expect(page.getByText(/Olá/i)).toBeVisible()
  })

  test('should show validation errors on empty login', async ({ page }) => {
    await page.goto('/login')
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(page.getByText('E-mail é obrigatório')).toBeVisible()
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
