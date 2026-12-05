import type { LegalTabId } from './legalDocuments'
import type { SearchMode } from '../constants/searchTabs'
import { SEARCH_TABS } from '../constants/searchTabs'

export type SiteLinkKind = 'route' | 'hash' | 'external'

export interface SiteLink {
  id: string
  label: string
  href: string
  kind: SiteLinkKind
  /** Título acessível / dica do destino */
  description?: string
  /** Query sem `?` — ex.: `tipo=flights` */
  search?: string
  /** Estado do React Router (ex.: aba de reserva) */
  state?: { mode?: SearchMode }
}

export const SITE_BRAND = {
  name: 'Voe Mais',
  tagline: 'Sua jornada começa aqui',
  description:
    'Conectamos você ao céu com a melhor experiência em aviação. Do cadastro à decolagem, estamos com você em cada etapa.',
  origin: 'https://voemais.com.br',
} as const

export const CONTACT_INFO = {
  email: 'contato@voemais.com.br',
  phone: '0800 123 4567',
  phoneTel: '+558001234567',
  schedule: 'Seg–Sex, 8h às 20h',
  supportNote: 'Suporte prioritário 24h para assinantes Premium e Executivo',
} as const

export const SOCIAL_LINKS = [
  {
    id: 'facebook',
    label: 'Facebook',
    href: 'https://facebook.com/voemais',
    letter: 'F',
    description: 'Siga a Voe Mais no Facebook',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    href: 'https://instagram.com/voemais',
    letter: 'I',
    description: 'Siga a Voe Mais no Instagram',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    href: 'https://linkedin.com/company/voemais',
    letter: 'L',
    description: 'Voe Mais no LinkedIn',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    href: 'https://youtube.com/@voemais',
    letter: 'Y',
    description: 'Canal Voe Mais no YouTube',
  },
] as const

/** Rotas da aplicação (React Router) */
export const APP_ROUTES: SiteLink[] = [
  { id: 'home', label: 'Início', href: '/', kind: 'route', description: 'Página principal' },
  {
    id: 'reservas',
    label: 'Reservas',
    href: '/reservas',
    kind: 'route',
    description: 'Buscar voos, hotéis e mais',
  },
  { id: 'login', label: 'Entrar', href: '/login', kind: 'route', description: 'Acesso à sua conta' },
  {
    id: 'cadastro',
    label: 'Cadastrar',
    href: '/cadastro',
    kind: 'route',
    description: 'Criar conta completa',
  },
  {
    id: 'dashboard',
    label: 'Painel',
    href: '/dashboard',
    kind: 'route',
    description: 'Área logada do usuário',
  },
  {
    id: 'contato',
    label: 'Fale Conosco',
    href: '/contato',
    kind: 'route',
    description: 'Página dedicada de contato e suporte',
  },
]

/** Âncoras da landing (Home) */
export const HOME_SECTIONS: SiteLink[] = [
  {
    id: 'recursos',
    label: 'Recursos',
    href: '/#recursos',
    kind: 'hash',
    description: 'Funcionalidades do portal',
  },
  {
    id: 'planos',
    label: 'Planos',
    href: '/#planos',
    kind: 'hash',
    description: 'Compare Bronze, Prata e Ouro',
  },
  {
    id: 'cadastro-rapido',
    label: 'Pré-cadastro',
    href: '/#cadastro-rapido',
    kind: 'hash',
    description: 'Formulário rápido na página inicial',
  },
]

/** Página dedicada Fale Conosco */
export const CONTACT_PAGE: SiteLink = APP_ROUTES[5]

/** Barra superior do rodapé — cada item com destino funcional */
export const FOOTER_CONTACT_ITEMS: SiteLink[] = [
  {
    id: 'footer-email',
    label: CONTACT_INFO.email,
    href: `mailto:${CONTACT_INFO.email}`,
    kind: 'external',
    description: 'Enviar e-mail para o suporte',
  },
  {
    id: 'footer-phone',
    label: CONTACT_INFO.phone,
    href: `tel:${CONTACT_INFO.phoneTel}`,
    kind: 'external',
    description: 'Ligar para o atendimento',
  },
  {
    id: 'footer-schedule',
    label: CONTACT_INFO.schedule,
    href: '/contato',
    kind: 'route',
    description: 'Ver formulário e horários de atendimento',
  },
]

/** Atalhos na coluna de marca */
export const FOOTER_BRAND_LINKS: SiteLink[] = [
  APP_ROUTES[0],
  APP_ROUTES[1],
  APP_ROUTES[3],
]

/** Serviços — cada link abre Reservas na aba correta */
export const SERVICE_LINKS: SiteLink[] = SEARCH_TABS.map((tab) => ({
  id: `service-${tab.id}`,
  label: tab.label,
  href: '/reservas',
  kind: 'route' as const,
  search: `tipo=${tab.id}`,
  state: { mode: tab.id as SearchMode },
  description: tab.submitLabel,
}))

export const LEGAL_FOOTER_ITEMS: { id: LegalTabId; label: string }[] = [
  { id: 'privacidade', label: 'Privacidade' },
  { id: 'termos', label: 'Termos' },
  { id: 'cookies', label: 'Cookies' },
  { id: 'lgpd', label: 'LGPD' },
]

/** Colunas de navegação do rodapé */
export const FOOTER_NAV_GROUPS = {
  site: {
    title: 'Navegação',
    links: [APP_ROUTES[0], ...HOME_SECTIONS, CONTACT_PAGE, APP_ROUTES[1]],
  },
  services: {
    title: 'Serviços',
    links: SERVICE_LINKS,
  },
  account: {
    title: 'Conta',
    links: [APP_ROUTES[2], APP_ROUTES[3], APP_ROUTES[4]],
  },
  support: {
    title: 'Suporte',
    links: [
      {
        id: 'suporte-contato',
        label: 'Fale conosco',
        href: '/contato',
        kind: 'route' as const,
        description: 'Página de contato',
      },
      {
        id: 'suporte-recursos',
        label: 'Central de ajuda',
        href: '/#recursos',
        kind: 'hash' as const,
        description: 'Recursos e dúvidas frequentes',
      },
      {
        id: 'suporte-email',
        label: CONTACT_INFO.email,
        href: `mailto:${CONTACT_INFO.email}`,
        kind: 'external' as const,
        description: 'E-mail de suporte',
      },
      {
        id: 'suporte-tel',
        label: CONTACT_INFO.phone,
        href: `tel:${CONTACT_INFO.phoneTel}`,
        kind: 'external' as const,
        description: 'Telefone de atendimento',
      },
    ],
  },
} as const

export function reservationPathForMode(mode: SearchMode): string {
  return `/reservas?tipo=${mode}`
}