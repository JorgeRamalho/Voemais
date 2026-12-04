import type { PlanoVoo } from '../types'

export const planosDisponiveis: PlanoVoo[] = [
  {
    id: 'basico',
    nome: 'Básico',
    descricao: 'Ideal para viajantes ocasionais',
    preco: 0,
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
    nome: 'Plus',
    descricao: 'Para quem viaja com frequência',
    preco: 49.9,
    beneficios: [
      'Tudo do plano Básico',
      'Bagagem inclusa (1 mala)',
      'Prioridade no check-in',
      'Milhas em dobro',
      'Suporte por chat 24h',
    ],
  },
  {
    id: 'premium',
    nome: 'Premium',
    descricao: 'Experiência completa de viagem',
    preco: 129.9,
    beneficios: [
      'Tudo do plano Plus',
      'Voos internacionais com desconto',
      'Acesso a salas VIP',
      'Concierge dedicado',
      'Seguro viagem incluso',
    ],
  },
]
