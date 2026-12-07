import { useRef } from 'react'
import FooterSiteLink from './FooterSiteLink'
import {
  DESTINATION_DEAL_ROWS,
  DESTINATION_SPOTLIGHTS,
  type DestinationDealsRow,
  type DestinationOffer,
  type DestinationSpotlight,
} from '../data/destinationDeals'
import { HOME_SEARCH_HASH } from '../data/siteMap'

function formatBRL(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(
    value,
  )
}

function formatReviews(count: number) {
  return new Intl.NumberFormat('pt-BR').format(count)
}

function useHorizontalScroll() {
  const trackRef = useRef<HTMLUListElement>(null)

  const scrollByDir = (dir: -1 | 1) => {
    const el = trackRef.current
    if (!el) return
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' })
  }

  return { trackRef, scrollByDir }
}

function DealsCarouselNav({ title, onPrev, onNext }: { title: string; onPrev: () => void; onNext: () => void }) {
  return (
    <>
      <button
        type="button"
        className="destination-deals-scroll-btn destination-deals-scroll-btn--prev"
        aria-label={`Ver ofertas anteriores: ${title}`}
        onClick={onPrev}
      >
        ‹
      </button>
      <button
        type="button"
        className="destination-deals-scroll-btn destination-deals-scroll-btn--next"
        aria-label={`Ver mais ofertas: ${title}`}
        onClick={onNext}
      >
        ›
      </button>
    </>
  )
}

function DestinationOfferCard({ offer }: { offer: DestinationOffer }) {
  const search = `tipo=${offer.searchMode}`

  return (
    <article className="destination-offer-card">
      <div className="destination-offer-media destination-offer-media--compact">
        <img src={offer.image} alt={offer.imageAlt} loading="lazy" decoding="async" width={280} height={193} />
        {offer.promo ? <span className="destination-offer-promo">{offer.promo}</span> : null}
        <span className="destination-offer-category">{offer.categoryBadge}</span>
      </div>
      <div className="destination-offer-body">
        <span className="destination-offer-pill">{offer.category}</span>
        <h4>{offer.title}</h4>
        <p className="destination-offer-detail">{offer.detail}</p>
        <p className="destination-deal-price">
          <strong>{formatBRL(offer.price)}</strong>
          {offer.priceWas != null ? <span className="destination-deal-price-was">{formatBRL(offer.priceWas)}</span> : null}
        </p>
        <FooterSiteLink
          link={{
            id: `offer-${offer.id}`,
            label: offer.ctaLabel,
            href: '/',
            kind: 'route',
            search,
            hash: HOME_SEARCH_HASH,
            description: `${offer.ctaLabel}: ${offer.title}`,
            state: { mode: offer.searchMode, destino: offer.searchDestino },
          }}
          className="destination-offer-link"
        >
          {offer.ctaLabel} →
        </FooterSiteLink>
      </div>
    </article>
  )
}

function SpotlightCard({ spot }: { spot: DestinationSpotlight }) {
  const stars = '★'.repeat(Math.round(spot.rating))

  return (
    <article className="destination-spotlight-card">
      <div className="destination-offer-media">
        <img src={spot.image} alt={spot.imageAlt} loading="lazy" decoding="async" width={360} height={240} />
        {spot.promo ? <span className="destination-offer-promo">{spot.promo}</span> : null}
        <span className="destination-offer-category">{spot.region}</span>
      </div>
      <div className="destination-spotlight-body">
        <div className="destination-spotlight-meta">
          <h3>{spot.city}</h3>
          <span className="destination-spotlight-region">{spot.region}</span>
          <p className="destination-spotlight-rating">
            <span aria-hidden="true">{stars}</span>{' '}
            <span>
              {spot.rating.toFixed(1)} ·{' '}
              <span className="destination-spotlight-reviews">{formatReviews(spot.reviewCount)} avaliações</span>
            </span>
          </p>
        </div>
        <p className="destination-spotlight-highlight">{spot.highlight}</p>
        <ul className="destination-spotlight-facts">
          {spot.facts.map((fact) => (
            <li key={fact.label}>
              <span className="destination-spotlight-fact-label">{fact.label}</span>
              {fact.text}
            </li>
          ))}
        </ul>
        <p className="destination-deal-price destination-deal-price--spotlight">
          Voos a partir de <strong>{formatBRL(spot.priceFrom)}</strong>
          {spot.priceWas != null ? <span className="destination-deal-price-was">{formatBRL(spot.priceWas)}</span> : null}
        </p>
        <FooterSiteLink
          link={{
            id: `spot-${spot.id}`,
            label: `Buscar voos para ${spot.city}`,
            href: '/',
            kind: 'route',
            search: 'tipo=flights',
            hash: HOME_SEARCH_HASH,
            description: `Inspirar viagem e buscar voos para ${spot.city}`,
            state: { mode: 'flights', destino: spot.searchDestino },
          }}
          className="btn btn-primary btn-sm destination-spotlight-cta"
        >
          Buscar voos
        </FooterSiteLink>
      </div>
    </article>
  )
}

function DestinationOfferRow({ row }: { row: DestinationDealsRow }) {
  const { trackRef, scrollByDir } = useHorizontalScroll()
  const headId = `deals-row-${row.id}`

  return (
    <div className="destination-deals-row">
      <div className="destination-deals-row-head">
        <div>
          <h3 className="destination-deals-row-title" id={headId}>
            {row.title}
          </h3>
          <p className="destination-deals-row-subtitle">{row.subtitle}</p>
        </div>
      </div>
      <div className="destination-deals-carousel">
        <DealsCarouselNav title={row.title} onPrev={() => scrollByDir(-1)} onNext={() => scrollByDir(1)} />
        <ul ref={trackRef} className="destination-deals-track" aria-labelledby={headId}>
          {row.offers.map((offer) => (
            <li key={offer.id} className="destination-deals-track-item">
              <DestinationOfferCard offer={offer} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function DestinationSpotlightsRow() {
  const { trackRef, scrollByDir } = useHorizontalScroll()
  const title = 'Guia dos destinos'
  const headId = 'deals-row-spotlight'

  return (
    <div className="destination-deals-row">
      <div className="destination-deals-row-head">
        <div>
          <h3 className="destination-deals-row-title" id={headId}>
            {title}
          </h3>
          <p className="destination-deals-row-subtitle">
            Fotos, melhor época, referências turísticas e faixa de preço — tudo para planejar antes de reservar.
          </p>
        </div>
      </div>
      <div className="destination-deals-carousel">
        <DealsCarouselNav title={title} onPrev={() => scrollByDir(-1)} onNext={() => scrollByDir(1)} />
        <ul ref={trackRef} className="destination-deals-track" aria-labelledby={headId}>
          {DESTINATION_SPOTLIGHTS.map((spot) => (
            <li key={spot.id} className="destination-deals-track-item destination-deals-track-item--spotlight">
              <SpotlightCard spot={spot} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function DestinationDealsSection() {
  return (
    <section className="destination-deals" id="ofertas" aria-labelledby="destination-deals-title">
      <div className="container">
        <header className="destination-deals-header">
          <h2 id="destination-deals-title">Destinos em destaque</h2>
          <p>
            Inspire-se com imagens de turismo, dicas de viagem, promoções e preços indicativos em hospedagens,
            passagens e pacotes — confira disponibilidade na busca.
          </p>
        </header>

        <DestinationSpotlightsRow />

        {DESTINATION_DEAL_ROWS.map((row) => (
          <DestinationOfferRow key={row.id} row={row} />
        ))}
      </div>
    </section>
  )
}

export default DestinationDealsSection