import { Fragment, useEffect, useRef, useState } from 'react'
import { contact, horizon, links, person, site } from '../../content.js'
import { plaintextCopy as copy } from './plaintext-copy.js'
import PlainProjects from './PlainProjects.jsx'
import PlainSky from './PlainSky.jsx'
import { useTheme } from './useTheme.js'
import './plaintext.css'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const LEADER_WIDTH = 17 // label plus dot leader, in characters

function month(value) {
  const [year, index] = value.split('-')
  return { year, name: MONTHS[Number(index) - 1] }
}

function range({ start, end }) {
  const from = month(start)
  if (!end) return `${from.name} ${from.year} – ${copy.now}`
  const to = month(end)
  if (from.year === to.year) return `${from.name} – ${to.name} ${to.year}`
  return `${from.name} ${from.year} – ${to.name} ${to.year}`
}

function Dates({ role }) {
  if (role.approximate) {
    return (
      <span>
        <span aria-hidden="true">~</span>
        <span className="plaintext-sr">{copy.approximate} </span>
        {role.start.slice(0, 4)} – {role.end.slice(0, 4)}
      </span>
    )
  }
  const periods = role.periods ? [...role.periods].reverse() : [role]
  return periods.map(period => <span key={period.start}>{range(period)}</span>)
}

// An address as people would type it, free to break after a slash on narrow screens.
function Address({ href }) {
  const parts = href.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '').split('/')
  return parts.map((part, index) => (
    <Fragment key={index}>
      {index > 0 && (
        <>
          /<wbr />
        </>
      )}
      {part}
    </Fragment>
  ))
}

// A plain-text button that switches between the live site's dark colours and paper.
function ThemeSwitch({ theme, onToggle }) {
  return (
    <p className="plaintext-theme">
      <button type="button" className="plaintext-spin" onClick={onToggle}>
        <span aria-hidden="true">[ </span>
        {theme === 'dark' ? copy.toLight : copy.toDark}
        <span aria-hidden="true"> ]</span>
      </button>
    </p>
  )
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  document.execCommand('copy')
  document.body.removeChild(area)
}

function CopyEmail({ email }) {
  const [copied, setCopied] = useState(false)
  const timerRef = useRef(0)

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const handleCopy = async () => {
    try {
      await copyText(email)
      setCopied(true)
      window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard denied */
    }
  }

  return (
    <>
      {' '}
      <button
        type="button"
        className="plaintext-spin plaintext-copy"
        onClick={handleCopy}
        aria-label={copy.copyEmailLabel}
      >
        <span aria-hidden="true">[ </span>
        {copied ? copy.copiedEmail : copy.copyEmail}
        <span aria-hidden="true"> ]</span>
      </button>
      <span className="plaintext-sr" role="status" aria-live="polite">
        {copied ? copy.copiedAnnouncement : ''}
      </span>
    </>
  )
}

export default function PlainText() {
  const roles = [...horizon.experience].sort((a, b) => b.start.localeCompare(a.start))
  const [theme, handleToggleTheme] = useTheme()
  const dark = theme === 'dark'

  return (
    <div className={`plaintext-page${dark ? ' is-night' : ''}`}>
      <a className="plaintext-skip" href="#plaintext-main">
        {copy.skip}
      </a>

      <div className="plaintext-body">
        <div className="plaintext-doc">
          <div className="plaintext-topbar">
            <p className="plaintext-meta">{copy.manual}</p>
            <ThemeSwitch theme={theme} onToggle={handleToggleTheme} />
          </div>
          <PlainSky />

          <main id="plaintext-main" tabIndex={-1}>
            <header className="plaintext-intro">
              <h1 className="plaintext-heading">{person.name}</h1>
              {copy.intro.map(paragraph => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <p>I work <strong>remotely</strong>, and I intend to keep it that way.</p>
            </header>

            <nav className="plaintext-contents" aria-labelledby="plaintext-contents-title">
              <h2 className="plaintext-heading" id="plaintext-contents-title">{copy.contentsTitle}</h2>
              <ul>
                {copy.contents.map(item => (
                  <li key={item.href}>
                    <a href={item.href}>{item.label}</a>
                    <span className="plaintext-contents-note">
                      <span aria-hidden="true">
                        {' '}
                        {'.'.repeat(Math.max(1, LEADER_WIDTH - item.label.length - 2))}{' '}
                      </span>
                      <span className="plaintext-sr">: </span>
                      {item.note}
                    </span>
                  </li>
                ))}
              </ul>
            </nav>

            <section id="about" className="plaintext-section" aria-labelledby="plaintext-about-title">
              <h2 className="plaintext-heading" id="plaintext-about-title">{copy.aboutTitle}</h2>
              {copy.about.map(paragraph => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>

            <section
              id="projects"
              className="plaintext-section"
              aria-labelledby="plaintext-projects-title"
            >
              <h2 className="plaintext-heading" id="plaintext-projects-title">{copy.projectsTitle}</h2>
              <PlainProjects />
            </section>

            <section id="work" className="plaintext-section" aria-labelledby="plaintext-work-title">
              <h2 className="plaintext-heading" id="plaintext-work-title">{copy.workTitle}</h2>
              <p>{copy.workIntro}</p>
              {roles.map(role => (
                <details className="plaintext-role" key={role.id}>
                  <summary>
                    <strong>{role.company}</strong>
                    <span className="plaintext-role-dates">
                      <Dates role={role} />
                    </span>
                    <span className="plaintext-role-title">{role.role}</span>
                  </summary>
                  <div className="plaintext-role-info">
                    <p>{role.summary}</p>
                    {role.work.length > 0 && (
                      <>
                        <p>{copy.projects}</p>
                        <ul className="plaintext-role-work">
                          {role.work.map(item => (
                            <li key={item}>{copy.workItems[item] || item.replace(' · ', ': ')}</li>
                          ))}
                        </ul>
                      </>
                    )}
                    <p className="plaintext-role-tools">
                      {copy.toolsLabel[role.id] || copy.tools} {role.tools.join(', ')}
                    </p>
                    {role.href && <p><a href={role.href}>{role.company} website</a></p>}
                  </div>
                </details>
              ))}
            </section>

            <section
              id="contact"
              className="plaintext-section"
              aria-labelledby="plaintext-contact-title"
            >
              <h2 className="plaintext-heading" id="plaintext-contact-title">{copy.contactTitle}</h2>
              <p>{copy.contactIntro}</p>
              <dl className="plaintext-contact">
                <div>
                  <dt>{copy.email}</dt>
                  <dd>
                    <a href={`mailto:${contact.email}`}>{contact.email}</a>
                    <CopyEmail email={contact.email} />
                  </dd>
                </div>
                {links.map(link => (
                  <div key={link.href}>
                    <dt>{link.label}</dt>
                    <dd>
                      <a href={link.href}>
                        <Address href={link.href} />
                      </a>
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          </main>

          <footer className="plaintext-footer">
            <p aria-hidden="true">-- </p>
            <p>
              {site.copyright}. {copy.signature} {dark ? copy.heart.dark : copy.heart.light}
            </p>
          </footer>
        </div>
      </div>
    </div>
  )
}
