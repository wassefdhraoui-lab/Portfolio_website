import { site, copy, conversationHref } from "@/data/site";
import { Identity } from "@/components/Identity";
import { ContactLinks } from "@/components/ContactLinks";
import { WorkShowcase } from "./WorkShowcase";

export function PortfolioPage() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <a href="#intro" className="brand" aria-label={`${site.name} home`} data-magnetic>
          <span data-motion-target><Identity /></span>
        </a>
        <span className="header-description mono">
          {copy.header.description}<br />{copy.header.detail}
        </span>
        <nav aria-label="Main navigation">
          {copy.navigation.map((link) => (
            <a key={link.href} href={link.href} data-magnetic>
              <span data-motion-target>{link.label}</span>
            </a>
          ))}
          <a href="#contact" className="nav-contact" data-magnetic>
            <span data-motion-target>{copy.contact.heading}</span>
            <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </header>
      <main id="main">
        <section id="intro" className="hero" aria-labelledby="hero-heading">
          <div className="hero-top">
            <span className="mono">{copy.hero.eyebrow}</span>
            <span className="mono">{copy.hero.disciplines}</span>
          </div>
          <div className="hero-type" data-reactive>
            <h1 id="hero-heading">
              <span>{copy.hero.firstLine}</span>
              <span className="hero-second" data-motion-target>
                {copy.hero.secondLine} <em>{copy.hero.emphasis}</em>
              </span>
            </h1>
          </div>
          <div className="hero-proof" aria-hidden="true">
            <div className="type-proof">
              <span className="mono">{copy.hero.annotation}</span>
              <span className="proof-glyph">Aa<span className="caret" /></span>
              <div className="proof-measure mono">
                <span>{copy.hero.proofLabels[0]}</span><span>×</span><span>{copy.hero.proofLabels[1]}</span>
              </div>
              <i className="handle handle--tl" /><i className="handle handle--tr" />
              <i className="handle handle--bl" /><i className="handle handle--br" />
            </div>
          </div>
          <div className="hero-bottom">
            <a href="#work" className="explore-link" data-magnetic>
              <span data-motion-target>{copy.hero.explore}</span><span aria-hidden="true">↓</span>
            </a>
            <p>{copy.hero.intro}<br />{copy.hero.introSecond}<br /><span>{copy.hero.aside}</span></p>
            <span className="mono hero-signature">{copy.hero.signature[0]}<br />{copy.hero.signature[1]}</span>
          </div>
        </section>
        <div className="portfolio-thesis">
          <span className="mono">{copy.thesis.label}</span>
          <p>{copy.thesis.lines[0]}<br />{copy.thesis.lines[1]}<br /><span>{copy.thesis.last}</span></p>
        </div>
        <WorkShowcase />
        <section id="about" className="about-section" aria-labelledby="about-heading">
          <div className="section-kicker">
            <span className="mono">{copy.about.kicker}</span><span className="mono">{copy.about.aside}</span>
          </div>
          <div className="about-intro">
            <h2 id="about-heading">{copy.about.heading[0]}<br />{copy.about.heading[1]}</h2>
            <p>{copy.about.intro}<span>{copy.about.detail}</span></p>
          </div>
          <div className="owner-list">
            <a href={`mailto:${site.owner.email}`} data-magnetic>
              <span className="mono">{copy.about.role}</span>
              <span className="owner-name" data-motion-target>{site.owner.name}</span>
              <span className="owner-write mono">{copy.work.empty.contact} ↗</span>
            </a>
          </div>
        </section>
        <section id="contact" className="contact-section" aria-labelledby="contact-heading">
          <div className="section-kicker">
            <span className="mono">{copy.contact.kicker}</span><span className="mono">{copy.contact.aside}</span>
          </div>
          <div className="contact-intro">
            <p>{copy.contact.intro[0]}<br />{copy.contact.intro[1]}</p>
            <span className="mono">{copy.contact.detail}</span>
          </div>
          <h2 id="contact-heading" className="contact-word">
            <a href={conversationHref()} data-magnetic>
              <span data-motion-target>{copy.contact.heading}<span className="contact-period">.</span></span>
              <span className="contact-plus" aria-hidden="true">↗</span>
            </a>
          </h2>
          <ContactLinks />
          <footer className="site-footer">
            <Identity />
            <span className="mono">{copy.contact.footer}</span>
            {site.socialLinks.map((link) => <a key={link.href} href={link.href} className="mono" rel="me">{link.label}</a>)}
            <a href="#intro" className="mono">Back to top ↑</a>
          </footer>
        </section>
      </main>
    </>
  );
}
