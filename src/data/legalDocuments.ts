/** Incremente ao alterar políticas para solicitar novo consentimento. */
export const LEGAL_POLICY_VERSION = '1'

export type LegalTabId = 'privacidade' | 'termos' | 'cookies' | 'lgpd'

export interface LegalTab {
  id: LegalTabId
  title: string
  summary: string
  sections: { title: string; body: string[] }[]
}

export const LEGAL_TABS: LegalTab[] = [
  {
    id: 'privacidade',
    title: 'Política de Privacidade',
    summary:
      'Explica como a Voe Mais coleta, usa, armazena e protege seus dados pessoais, em conformidade com a LGPD.',
    sections: [
      {
        title: 'Dados que coletamos',
        body: [
          'Identificação e contato (nome, e-mail, telefone, CPF), endereço, dados de reservas, informações de navegação (cookies) e, se você informar no cadastro, dados sensíveis opcionais como tipo sanguíneo e contato de emergência — somente com consentimento.',
        ],
      },
      {
        title: 'Finalidades',
        body: [
          'Criar conta, processar reservas, prestar suporte, cumprir obrigações legais, melhorar a segurança e a experiência na plataforma.',
        ],
      },
      {
        title: 'Seus direitos',
        body: [
          'Você pode solicitar acesso, correção, exclusão, portabilidade e revogação de consentimento pelo e-mail privacidade@voemais.com.br.',
        ],
      },
    ],
  },
  {
    id: 'termos',
    title: 'Termos de Uso',
    summary: 'Regras para utilização do portal Voe Mais, cadastro, reservas e planos.',
    sections: [
      {
        title: 'Uso do serviço',
        body: [
          'Ao usar o site você concorda com estes termos. A Voe Mais atua como plataforma de busca e gestão; voos e hotéis são fornecidos por parceiros com regras próprias.',
        ],
      },
      {
        title: 'Conta e responsabilidade',
        body: [
          'Mantenha seus dados corretos e proteja sua senha. É proibido uso fraudulento, acesso não autorizado ou qualquer atividade ilegal na plataforma.',
        ],
      },
      {
        title: 'Foro',
        body: ['Aplicam-se as leis brasileiras, inclusive o Código de Defesa do Consumidor quando couber.'],
      },
    ],
  },
  {
    id: 'cookies',
    title: 'Política de Cookies',
    summary: 'Como utilizamos cookies e tecnologias semelhantes no site.',
    sections: [
      {
        title: 'Tipos de cookies',
        body: [
          'Necessários: login e funcionamento básico. Preferências: lembram suas escolhas. Analíticos: ajudam a entender o uso do site (somente se você aceitar).',
        ],
      },
      {
        title: 'Gestão',
        body: [
          'Você pode aceitar ou recusar cookies opcionais neste aviso. O navegador também permite bloquear cookies, o que pode afetar algumas funções.',
        ],
      },
    ],
  },
  {
    id: 'lgpd',
    title: 'LGPD',
    summary: 'Nosso compromisso com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).',
    sections: [
      {
        title: 'Controlador e encarregado',
        body: [
          'A Voe Mais é controladora dos dados do portal. Canal do encarregado (DPO): privacidade@voemais.com.br | 0800 123 4567.',
        ],
      },
      {
        title: 'Bases legais',
        body: [
          'Tratamos dados com base em consentimento, execução de contrato, obrigação legal e legítimo interesse, conforme cada situação descrita na Política de Privacidade.',
        ],
      },
      {
        title: 'ANPD',
        body: [
          'Você pode registrar reclamação junto à Autoridade Nacional de Proteção de Dados: www.gov.br/anpd.',
        ],
      },
    ],
  },
]

export const LEGAL_TAB_BY_ID: Record<LegalTabId, LegalTab> = Object.fromEntries(
  LEGAL_TABS.map((tab) => [tab.id, tab]),
) as Record<LegalTabId, LegalTab>