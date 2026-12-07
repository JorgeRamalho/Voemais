import { Link } from 'react-router-dom'

interface LogoProps {
  showSlogan?: boolean
  size?: 'xs' | 'sm' | 'md' | 'lg'
  /** Fundos escuros (header / footer): texto claro e “Mais” em destaque */
  onDark?: boolean
}

function Logo({ showSlogan = true, size = 'md', onDark = false }: LogoProps) {
  const iconSize =
    size === 'xs' ? 26 : size === 'sm' ? 32 : size === 'lg' ? 56 : 44
  const titleSize =
    size === 'xs' ? '1.05rem' : size === 'sm' ? '1.2rem' : size === 'lg' ? '2rem' : '1.5rem'
  const gradId = `logoSky-${size}`
  const goldId = `logoGold-${size}`

  return (
    <Link
      to="/"
      className={`logo${onDark ? ' logo--on-dark' : ''}`}
      style={{ textDecoration: 'none' }}
      title="Voe Mais — Início"
    >
      <svg
        className="logo-icon"
        width={iconSize}
        height={iconSize}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00214D" />
            <stop offset="100%" stopColor="#0077FF" />
          </linearGradient>
          <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF6B00" />
            <stop offset="100%" stopColor="#FFA94D" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="30" fill={`url(#${gradId})`} />
        <path
          d="M32 15L26 30L20 28L18 32L26 34L26 38L30 36L32 45L34 36L38 38L38 34L46 32L44 28L38 30Z"
          fill="white"
          opacity="0.95"
        />
        <circle cx="32" cy="20" r="3" fill={`url(#${goldId})`} />
      </svg>
      <div className="logo-text">
        <div className="logo-title" style={{ fontSize: titleSize }}>
          <span>Voe</span><span>Mais</span>
        </div>
        {showSlogan && <span className="logo-slogan">Sua Jornada Começa Aqui</span>}
      </div>
    </Link>
  )
}

export default Logo