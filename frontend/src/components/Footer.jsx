import './Footer.css';

/**
 * Componente Footer genérico reutilizable
 * @param {Object} props
 * @param {string} props.companyName - Nombre de la empresa (default: 'Ugoke')
 * @param {string} props.year - Año (default: año actual)
 * @param {Array} props.links - Array de objetos con {href, label}
 * @param {Object} props.socialLinks - Objeto con redes sociales {facebook, instagram, twitter, linkedin}
 * @param {string} props.contactEmail - Email de contacto
 * @param {string} props.contactPhone - Teléfono de contacto
 */
export default function Footer({ 
  companyName = 'Ugoke',
  year = new Date().getFullYear(),
  links = [],
  socialLinks = {},
  contactEmail,
  contactPhone
}) {
  const hasContact = contactEmail || contactPhone;
  const hasSocial = Object.keys(socialLinks).length > 0;

  return (
    <footer className="ugoke-footer">
      <div className="container">
        <div className="row g-4">
          {/* Columna 1: Logo y descripción */}
          <div className="col-lg-4 col-md-6">
            <div className="ugoke-footer-brand">
              <img 
                src="/Ugoke.png" 
                alt={`${companyName} Logo`} 
                className="ugoke-footer-logo"
              />
              <h5 className="ugoke-footer-title">{companyName}</h5>
            </div>
            <p className="ugoke-footer-description">
              Sistema de gestión integral para profesionales de la salud.
              Facilitamos la rehabilitación física con tecnología innovadora.
            </p>
          </div>

          {/* Columna 2: Enlaces rápidos */}
          {links.length > 0 && (
            <div className="col-lg-2 col-md-6">
              <h6 className="ugoke-footer-heading">Enlaces Rápidos</h6>
              <ul className="ugoke-footer-links">
                {links.map((link, index) => (
                  <li key={index}>
                    <a href={link.href} className="ugoke-footer-link">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Columna 3: Contacto */}
          {hasContact && (
            <div className="col-lg-3 col-md-6">
              <h6 className="ugoke-footer-heading">Contacto</h6>
              <ul className="ugoke-footer-contact">
                {contactEmail && (
                  <li>
                    <i className="bi bi-envelope-fill"></i>
                    <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
                  </li>
                )}
                {contactPhone && (
                  <li>
                    <i className="bi bi-telephone-fill"></i>
                    <a href={`tel:${contactPhone}`}>{contactPhone}</a>
                  </li>
                )}
              </ul>
            </div>
          )}

          {/* Columna 4: Redes sociales */}
          {hasSocial && (
            <div className="col-lg-3 col-md-6">
              <h6 className="ugoke-footer-heading">Síguenos</h6>
              <div className="ugoke-footer-social">
                {socialLinks.facebook && (
                  <a 
                    href={socialLinks.facebook} 
                    className="ugoke-social-link"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                  >
                    <i className="bi bi-facebook"></i>
                  </a>
                )}
                {socialLinks.instagram && (
                  <a 
                    href={socialLinks.instagram} 
                    className="ugoke-social-link"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                  >
                    <i className="bi bi-instagram"></i>
                  </a>
                )}
                {socialLinks.twitter && (
                  <a 
                    href={socialLinks.twitter} 
                    className="ugoke-social-link"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Twitter"
                  >
                    <i className="bi bi-twitter"></i>
                  </a>
                )}
                {socialLinks.linkedin && (
                  <a 
                    href={socialLinks.linkedin} 
                    className="ugoke-social-link"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                  >
                    <i className="bi bi-linkedin"></i>
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Separador */}
        <hr className="ugoke-footer-divider" />

        {/* Copyright */}
        <div className="ugoke-footer-bottom">
          <p className="mb-0">
            &copy; {year} <strong>{companyName}</strong>. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}