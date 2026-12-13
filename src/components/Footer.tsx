import { Link } from 'react-router-dom'
import { profile } from '../data/site'

export function SocialLinks() {
  return profile.socials.map(social => (
    <a key={social.label} href={social.href} target="_blank" rel="noreferrer">{social.label}</a>
  ))
}

export function Footer() {
  return (
    <footer className="site-footer" id="contact">
      <div className="footer-columns">
        <section className="footer-column">
          <h2>Sitemap</h2>
          <div className="footer-sitemap">
            <div><Link to="/">Home</Link><Link to="/work">Work</Link><Link to="/contact">Contact</Link></div>
            <div><Link to="/about">About</Link><Link to="/#services">Services</Link><Link to="/#clients">Clients</Link><Link to="/#values">Values</Link></div>
          </div>
        </section>
        <section className="footer-column">
          <h2>Details</h2>
          <div>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <a href={`tel:${profile.telephone}`}>{profile.phone}</a>
            <span>Based in SF, working globally</span>
            <Link to="/contact">Open for projects</Link>
          </div>
        </section>
        <section className="footer-column">
          <h2>Socials</h2>
          <div><SocialLinks /></div>
        </section>
      </div>
      <div className="footer-wordmark"><span>MIKO MILLER</span></div>
      <div className="footer-credits mono">
        <span>©2026 MIKO MILLER</span><span>PRODUCT DESIGNER</span>
        <span>OPEN FOR PROJECTS</span><span>DESIGNED &amp; BUILT BY MIKO</span>
      </div>
    </footer>
  )
}
