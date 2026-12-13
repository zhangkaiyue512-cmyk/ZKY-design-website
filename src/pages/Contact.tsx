import { useState, type FormEvent } from 'react'
import { Arrow } from '../components/Icons'
import { media, profile } from '../data/site'
import { Reveal } from '../motion/Reveal'
import '../styles/contact.css'

export function Contact() {
  const [draft, setDraft] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const name = String(fields.get('name')).trim()
    const email = String(fields.get('email')).trim()
    const message = String(fields.get('message')).trim()
    const subject = encodeURIComponent(`Project enquiry from ${name}`)
    const body = encodeURIComponent(`${message}\n\n${name}\n${email}`)
    const href = `mailto:${profile.email}?subject=${subject}&body=${body}`
    setDraft(href)
    window.location.assign(href)
  }
  return (
    <section className="contact-page">
      <div className="contact-backdrop" aria-hidden="true"><img src={media.portrait} alt="" fetchPriority="high" /></div>
      <Reveal className="eyebrow contact-eyebrow" immediate delay={.09} distance={17}><p>(01) Get in touch</p></Reveal>
      <Reveal immediate delay={.16} distance={28}><h1 className="display">Let’s talk</h1></Reveal>
      <Reveal className="contact-form-wrap" immediate delay={.21} distance={20}>
        <form className="contact-form" onSubmit={submit}>
          <div className="contact-row">
            <label><span>What’s your name</span><input type="text" name="name" autoComplete="name" placeholder="Jane Smith" required maxLength={150} /></label>
            <label><span>Your e-mail</span><input type="email" name="email" autoComplete="email" placeholder="jane@studio.com" required maxLength={254} /></label>
          </div>
          <label><span>Tell me about your project</span><textarea name="message" placeholder="A new brand, a product, a website..." rows={4} required maxLength={2200} /></label>
          <div className="contact-submit">
            <button className="pill pill--red" type="submit">Send message <Arrow /></button>
            {draft && <p role="status">Finish sending in your email app. <a href={draft}>Open email draft</a></p>}
          </div>
        </form>
      </Reveal>
      <Reveal className="contact-details">
        <div><p>Email</p><a href={`mailto:${profile.email}`}>{profile.email}</a></div>
        <div><p>Phone</p><a href={`tel:${profile.telephone}`}>{profile.phone}</a></div>
        <div><p>Social</p><a href="https://www.instagram.com/" target="_blank" rel="noreferrer">Instagram</a></div>
      </Reveal>
    </section>
  )
}
