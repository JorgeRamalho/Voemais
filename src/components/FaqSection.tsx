import { useId, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FAQ_CATEGORIES,
  FAQ_INTRO,
  getAllFaqItems,
  type FaqCategory,
  type FaqItem,
} from '../data/faq'
import { CONTACT_PAGE, CONTACT_INFO } from '../data/siteMap'

function normalizeSearch(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
}

function itemMatchesQuery(item: FaqItem, query: string): boolean {
  if (!query) return true
  const haystack = [
    item.question,
    ...item.paragraphs,
    ...(item.steps ?? []),
    ...(item.tips ?? []),
  ]
    .join(' ')
    .toLowerCase()
  const normalizedHaystack = haystack.normalize('NFD').replace(/\p{M}/gu, '')
  return normalizedHaystack.includes(query)
}

interface FaqAccordionProps {
  item: FaqItem
  categoryId: string
  open: boolean
  onToggle: () => void
}

function FaqAccordion({ item, categoryId, open, onToggle }: FaqAccordionProps) {
  const panelId = `${categoryId}-${item.id}-panel`
  const buttonId = `${categoryId}-${item.id}-button`

  return (
    <div className={`faq-item${open ? ' faq-item--open' : ''}`}>
      <h3 className="faq-item__heading">
        <button
          type="button"
          id={buttonId}
          className="faq-item__trigger"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <span className="faq-item__question">{item.question}</span>
          <span className="faq-item__chevron" aria-hidden="true">
            {open ? '−' : '+'}
          </span>
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        className="faq-item__panel"
        hidden={!open}
      >
        {item.paragraphs.map((paragraph, index) => (
          <p key={`${item.id}-p-${index}`}>{paragraph}</p>
        ))}
        {item.steps && item.steps.length > 0 ? (
          <div className="faq-item__block">
            <p className="faq-item__label">Passo a passo</p>
            <ol className="faq-item__steps">
              {item.steps.map((step, stepIndex) => (
                <li key={`${item.id}-s-${stepIndex}`}>{step}</li>
              ))}
            </ol>
          </div>
        ) : null}
        {item.tips && item.tips.length > 0 ? (
          <div className="faq-item__block faq-item__tips">
            <p className="faq-item__label">Dicas</p>
            <ul>
              {item.tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function FaqSection() {
  const searchFieldId = useId()
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<string | 'all'>('all')
  const [openId, setOpenId] = useState<string | null>(null)

  const normalizedQuery = useMemo(() => normalizeSearch(query), [query])

  const visibleCategories = useMemo((): FaqCategory[] => {
    return FAQ_CATEGORIES.map((category) => ({
      ...category,
      items: category.items.filter((item) => itemMatchesQuery(item, normalizedQuery)),
    })).filter((category) => {
      if (activeCategory !== 'all' && category.id !== activeCategory) return false
      return category.items.length > 0
    })
  }, [activeCategory, normalizedQuery])

  const totalVisible = useMemo(
    () => visibleCategories.reduce((sum, c) => sum + c.items.length, 0),
    [visibleCategories],
  )

  const handleToggle = (compoundId: string) => {
    setOpenId((current) => (current === compoundId ? null : compoundId))
  }

  const handleCategoryChange = (id: string | 'all') => {
    setActiveCategory(id)
    setOpenId(null)
  }

  return (
    <section className="faq-section" aria-labelledby="faq-heading">
      <div className="container">
        <nav className="contato-breadcrumb" aria-label="Navegação">
          <Link to="/">Início</Link>
          <span aria-hidden="true">/</span>
          <span>Central de Ajuda</span>
        </nav>

        <header className="faq-header">
          <span className="section-emoji" aria-hidden="true">
            💡
          </span>
          <h1 id="faq-heading">{FAQ_INTRO.title}</h1>
          <p className="faq-header__subtitle">{FAQ_INTRO.subtitle}</p>
        </header>

        <div className="faq-guide card" role="note">
          <h2 className="faq-guide__title">Como usar esta página</h2>
          <ol className="faq-guide__list">
            {FAQ_INTRO.howToUse.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
        </div>

        <div className="faq-toolbar">
          <div className="form-group faq-search">
            <label className="form-label" htmlFor={searchFieldId}>
              Buscar na central de ajuda
            </label>
            <input
              id={searchFieldId}
              type="search"
              className="form-input"
              placeholder="Ex.: milhas, cancelar reserva, login..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setOpenId(null)
              }}
              autoComplete="off"
            />
          </div>
          <p className="faq-result-count" aria-live="polite">
            {totalVisible === 0
              ? 'Nenhuma pergunta encontrada para os filtros atuais.'
              : `${totalVisible} pergunta${totalVisible === 1 ? '' : 's'} encontrada${totalVisible === 1 ? '' : 's'}`}
          </p>
        </div>

        <div className="faq-filters" role="tablist" aria-label="Filtrar por tema">
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'all'}
            className={`faq-filter-btn${activeCategory === 'all' ? ' active' : ''}`}
            onClick={() => handleCategoryChange('all')}
          >
            Todos os temas
          </button>
          {FAQ_CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={activeCategory === category.id}
              className={`faq-filter-btn${activeCategory === category.id ? ' active' : ''}`}
              onClick={() => handleCategoryChange(category.id)}
            >
              <span aria-hidden="true">{category.emoji} </span>
              {category.title}
            </button>
          ))}
        </div>

        <div className="faq-categories">
          {visibleCategories.length === 0 ? (
            <div className="faq-empty card">
              <p>
                Não encontramos resultados. Tente outras palavras ou{' '}
                <button
                  type="button"
                  className="faq-link-button"
                  onClick={() => {
                    setQuery('')
                    setActiveCategory('all')
                  }}
                >
                  limpar filtros
                </button>
                .
              </p>
            </div>
          ) : (
            visibleCategories.map((category) => (
              <section
                key={category.id}
                className="faq-category"
                aria-labelledby={`faq-cat-${category.id}`}
              >
                <div className="faq-category__head">
                  <h2 id={`faq-cat-${category.id}`}>
                    <span aria-hidden="true">{category.emoji} </span>
                    {category.title}
                  </h2>
                  <p>{category.summary}</p>
                </div>
                <div className="faq-list">
                  {category.items.map((item) => {
                    const compoundId = `${category.id}:${item.id}`
                    return (
                      <FaqAccordion
                        key={item.id}
                        item={item}
                        categoryId={category.id}
                        open={openId === compoundId}
                        onToggle={() => handleToggle(compoundId)}
                      />
                    )
                  })}
                </div>
              </section>
            ))
          )}
        </div>

        <aside className="faq-cta card" aria-labelledby="faq-cta-heading">
          <h2 id="faq-cta-heading">Ainda precisa de ajuda?</h2>
          <p>
            Nossa equipe está disponível pelos canais abaixo. Tenha em mãos sua matrícula ou ID
            da reserva para agilizar o atendimento.
          </p>
          <ul className="faq-cta__channels">
            <li>
              <strong>E-mail:</strong>{' '}
              <a href={`mailto:${CONTACT_INFO.email}`}>{CONTACT_INFO.email}</a>
            </li>
            <li>
              <strong>Telefone:</strong>{' '}
              <a href={`tel:${CONTACT_INFO.phoneTel}`}>{CONTACT_INFO.phone}</a>
            </li>
            <li>
              <strong>Horário:</strong> {CONTACT_INFO.schedule}
            </li>
          </ul>
          <p className="faq-cta__note">{CONTACT_INFO.supportNote}</p>
          <Link to={CONTACT_PAGE.href} className="btn btn-primary">
            Abrir Fale Conosco
          </Link>
        </aside>

        <p className="faq-meta text-sm">
          Última atualização da central: conteúdo alinhado aos serviços e políticas do portal Voe
          Mais. Para termos legais completos, consulte Privacidade, Termos, Cookies e LGPD no
          rodapé.
        </p>
      </div>
    </section>
  )
}

export default FaqSection

/** Export para testes ou SEO futuro */
export { getAllFaqItems }