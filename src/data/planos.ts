import type { PlanoVoo } from '../types'

export const planosDisponiveis: PlanoVoo[] = [
  {
    id: 'basico',
    nome: 'Bronze',
    descricao: 'Ideal para viajantes ocasionais',
    preco: 39.9,
    emoji: '🥉',
    tier: 'bronze',
    beneficios: [
      'Reservas de voos nacionais',
      'Busca de hotéis',
      'Viagens Melhores Preços',
      'Suporte por e-mail',
      'Acúmulo de milhas padrão',
    ],
  },
  {
    id: 'plus',
    nome: 'Prata',
    descricao: 'Para quem viaja com frequência',
    preco: 79.9,
    emoji: '🥈',
    tier: 'prata',
    beneficios: [
      'Tudo do plano Bronze',
      'Bagagem inclusa (1 mala)',
      'Prioridade no check-in',
      'Milhas em dobro',
      'Suporte por chat 24h',
    ],
  },
  {
    id: 'premium',
    nome: 'Ouro',
    descricao: 'Experiência completa de viagem',
    preco: 109.9,
    emoji: '🥇',
    tier: 'ouro',
    beneficios: [
      'Tudo do plano Prata',
      'Voos internacionais com desconto',
      'Acesso a salas VIP',
      'Concierge dedicado',
      'Seguro viagem incluso',
    ],
  },
]

export function getPlanoNome(id: string): string {
  return planosDisponiveis.find((p) => p.id === id)?.nome ?? id
}