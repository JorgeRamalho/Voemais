import { Link } from 'react-router-dom'
import { SEARCH_TABS } from '../constants/searchTabs'
import { HOME_SEARCH_HASH } from '../data/siteMap'
import {
  ABOUT_CTA,
  ABOUT_INTRO,
  ABOUT_JOURNEY,
  ABOUT_MISSION,
  ABOUT_PROMISES,
  ABOUT_SERVICES,
  ABOUT_VALUES,
  ABOUT_VISION,
  ABOUT_WHY_BOOK,
} from '../data/aboutVoeMais'

function AboutSection() {
  return (
    <section className="about-section" aria-labelledby="about-heading">
      <div className="container">
        <nav className="contato-breadcrumb about-breadcrumb" aria-label="Navegação">
          <Link to="/">Início</Link>
          <span aria-hidden="true">/</span>
          <span>Quem Somos</span>
        </nav>

        <header className="about-hero">
          <span className="section-emoji about-hero__emoji" aria-hidden="true">
            {ABOUT_INTRO.emoji}
          </span>
          <p className="about-hero__eyebrow">{ABOUT_INTRO.subtitle}</p>
          <h1 id="about-heading">{ABOUT_INTRO.title}</h1>
          <p className="about-hero__lead">{ABOUT_INTRO.lead}</p>
        </header>

        <div className="about-mission-grid">
          <article className="about-mission-card">
            <span className="section-emoji" aria-hidden="true">
              {ABOUT_MISSION.emoji}
            </span>
            <h2>{ABOUT_MISSION.title}</h2>
            <p className="about-card__caption">{ABOUT_MISSION.caption}</p>
            <p className="about-card__body">{ABOUT_MISSION.body}</p>
          </article>
          <article className="about-mission-card">
            <span className="section-emoji" aria-hidden="true">
              {ABOUT_VISION.emoji}
            </span>
            <h2>{ABOUT_VISION.title}</h2>
            <p className="about-card__caption">{ABOUT_VISION.caption}</p>
            <p className="about-card__body">{ABOUT_VISION.body}</p>
          </article>
        </div>

        <div className="about-block">
          <span className="section-emoji" aria-hidden="true">
            {ABOUT_WHY_BOOK.emoji}
          </span>
          <h2>{ABOUT_WHY_BOOK.title}</h2>
          <p className="about-block__caption">{ABOUT_WHY_BOOK.caption}</p>
          <ul className="about-card-grid">
            {ABOUT_WHY_BOOK.items.map((item) => (
              <li key={item.title} className="about-info-card">
                <span className="about-info-card__icon" aria-hidden="true">
                  {item.icon}
                </span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="about-block about-block--surface">
          <span className="section-emoji" aria-hidden="true">
            {ABOUT_SERVICES.emoji}
          </span>
          <h2>{ABOUT_SERVICES.title}</h2>
          <p className="about-block__caption">{ABOUT_SERVICES.caption}</p>
          <p className="about-block__intro">{ABOUT_SERVICES.intro}</p>
          <ul className="about-service-grid">
            {SEARCH_TABS.map((tab) => (
              <li key={tab.id}>
                <Link
                  to={{ pathname: '/', search: `tipo=${tab.id}`, hash: HOME_SEARCH_HASH }}
                  className="about-service-card"
                >
                  <span className="about-service-card__icon" aria-hidden="true">
                    {tab.icon}
                  </span>
                  <span className="about-service-card__label">{tab.label}</span>
                  <span className="about-service-card__hint">{tab.submitLabel}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="about-block">
          <span className="section-emoji" aria-hidden="true">
            {ABOUT_VALUES.emoji}
          </span>
          <h2>{ABOUT_VALUES.title}</h2>
          <p className="about-block__caption">{ABOUT_VALUES.caption}</p>
          <ul className="about-card-grid about-card-grid--values">
            {ABOUT_VALUES.items.map((item) => (
              <li key={item.title} className="about-info-card about-info-card--compact">
                <span className="about-info-card__icon" aria-hidden="true">
                  {item.icon}
                </span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="about-block about-journey">
          <span className="section-emoji" aria-hidden="true">
            {ABOUT_JOURNEY.emoji}
          </span>
          <h2>{ABOUT_JOURNEY.title}</h2>
          <p className="about-block__caption">{ABOUT_JOURNEY.caption}</p>
          <ol className="about-journey-list">
            {ABOUT_JOURNEY.steps.map((step, index) => (
              <li key={step.title} className="about-journey-step">
                <span className="about-journey-step__num" aria-hidden="true">
                  {index + 1}
                </span>
                <span className="about-journey-step__icon" aria-hidden="true">
                  {step.icon}
                </span>
                <div className="about-journey-step__text">
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="about-block about-block--surface">
          <span className="section-emoji" aria-hidden="true">
            {ABOUT_PROMISES.emoji}
          </span>
          <h2>{ABOUT_PROMISES.title}</h2>
          <p className="about-block__caption">{ABOUT_PROMISES.caption}</p>
          <ul className="about-promise-list">
            {ABOUT_PROMISES.items.map((item) => (
              <li key={item.title} className="about-promise-item">
                <span className="about-promise-item__icon" aria-hidden="true">
                  {item.icon}
                </span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <aside className="about-cta" aria-labelledby="about-cta-title">
          <span className="section-emoji" aria-hidden="true">
            {ABOUT_CTA.emoji}
          </span>
          <h2 id="about-cta-title">{ABOUT_CTA.title}</h2>
          <p className="about-block__caption">{ABOUT_CTA.caption}</p>
          <p className="about-cta__body">{ABOUT_CTA.body}</p>
          <div className="about-cta__actions">
            <Link to="/" className="btn btn-primary">
              Buscar viagens ✈️
            </Link>
            <Link to="/cadastro" className="btn btn-outline">
              Criar conta 🧑‍✈️
            </Link>
            <Link to="/contato" className="btn btn-outline">
              Falar com a gente 💬
            </Link>
          </div>
        </aside>
      </div>
    </section>
  )
}

export default AboutSection