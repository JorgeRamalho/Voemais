import { useState, useEffect, useCallback } from 'react'

const slides = [
  {
    url: 'https://images.unsplash.com/photo-1540339832862-474599807836?w=2560&h=1440&fit=crop&q=85',
    alt: 'Passageiros acomodados nos assentos no interior do avião',
    caption: 'Embarque seguro e confortável',
  },
  {
    url: 'https://images.unsplash.com/photo-1787839137485-da1cc270d970?w=2560&h=1440&fit=crop&q=85',
    alt: 'Terminal movimentado com passageiros, malas e painéis de voos',
    caption: 'Terminais modernos para sua jornada',
  },
  {
    url: 'https://images.unsplash.com/photo-1787055923493-492659dec9ce?w=2560&h=1440&fit=crop&q=85',
    alt: 'Cenário turístico com balões sobre formações rochosas ao entardecer',
    caption: 'Destinos incríveis esperam por você',
  },
  {
    url: 'https://images.unsplash.com/photo-1774995842354-a87e489f45f3?w=2560&h=1440&fit=crop&q=85',
    alt: 'Avião na pista ao pôr do sol com céu dramático',
    caption: 'Voos com os melhores horários',
  },
  {
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=2560&h=1440&fit=crop&q=85',
    alt: 'Praia paradisíaca com areia clara e mar azul-turquesa',
    caption: 'Cada viagem é uma nova história',
  },
]

function Carousel() {
  const [current, setCurrent] = useState(0)
  const [isTransitioning, setIsTransitioning] = useState(false)

  const goTo = useCallback((index: number) => {
    if (isTransitioning) return
    setIsTransitioning(true)
    setCurrent(index)
    setTimeout(() => setIsTransitioning(false), 600)
  }, [isTransitioning])

  const next = useCallback(() => {
    goTo((current + 1) % slides.length)
  }, [current, goTo])

  const prev = useCallback(() => {
    goTo((current - 1 + slides.length) % slides.length)
  }, [current, goTo])

  useEffect(() => {
    const timer = setInterval(next, 5000)
    return () => clearInterval(timer)
  }, [next])

  return (
    <section className="carousel">
      <div className="carousel-track">
        {slides.map((slide, i) => (
          <div
            key={i}
            className={`carousel-slide ${i === current ? 'active' : ''}`}
            style={{ backgroundImage: `url(${slide.url})` }}
            role="img"
            aria-label={slide.alt}
          >
            <div className="carousel-overlay" />
            <div className={`carousel-caption ${i === current ? 'active' : ''}`}>
              <span>{slide.caption}</span>
            </div>
          </div>
        ))}
      </div>

      <button type="button" className="carousel-btn carousel-prev" onClick={prev} aria-label="Anterior">
        ‹
      </button>
      <button type="button" className="carousel-btn carousel-next" onClick={next} aria-label="Próximo">
        ›
      </button>

      <div className="carousel-dots">
        {slides.map((_, i) => (
          <button
            type="button"
            key={i}
            className={`carousel-dot ${i === current ? 'active' : ''}`}
            onClick={() => goTo(i)}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>
    </section>
  )
}

export default Carousel
