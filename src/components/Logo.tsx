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
  const trailId = `logoTrail-${size}`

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
          <linearGradient id={gradId} x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00214D" />
            <stop offset="55%" stopColor="#0055B3" />
            <stop offset="100%" stopColor="#0077FF" />
          </linearGradient>
          <linearGradient id={trailId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FF6B00" stopOpacity={0} />
            <stop offset="40%" stopColor="#FF6B00" stopOpacity={0.85} />
            <stop offset="100%" stopColor="#FFA94D" stopOpacity={0.35} />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="30" fill={`url(#${gradId})`} />
        <path
          d="M8 44 Q20 38 28 32"
          fill="none"
          stroke={`url(#${trailId})`}
          strokeWidth={3}
          strokeLinecap="round"
        />
        <g transform="translate(30 26) rotate(-22)">
          <path d="M-14 4 L16 4 L18 2 L16 0 L-14 0 Z" fill="white" />
          <path d="M-2 0 L-10 -9 L-4 -9 L2 0 Z" fill="white" opacity={0.95} />
          <path d="M-2 4 L-10 13 L-4 13 L2 4 Z" fill="white" opacity={0.9} />
          <path d="M-14 1.5 L-18 1.5 L-17 2.5 L-14 2.5 Z" fill="#0077FF" />
          <rect x={-6} y={1.2} width={10} height={1.6} rx={0.4} fill="#FF6B00" opacity={0.9} />
          <ellipse cx={12} cy={2} rx={3.2} ry={2.2} fill="#E0F2FE" />
        </g>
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