import { Link } from 'react-router-dom'
import { CONTACT_INFO } from '../data/siteMap'

function HeaderUtilityBar() {
  return (
    <div className="header-utility">
      <div className="header-utility-inner">
        <span className="header-utility-item">
          <span aria-hidden="true">📞 </span>
          <a href={`tel:${CONTACT_INFO.phoneTel}`}>{CONTACT_INFO.phone}</a>
          <span className="header-utility-muted"> · {CONTACT_INFO.schedule}</span>
        </span>
        <span className="header-utility-links">
          <Link to="/ajuda">Central de ajuda</Link>
          <Link to="/contato">Fale conosco</Link>
        </span>
      </div>
    </div>
  )
}

export default HeaderUtilityBar