import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Code2, Menu, X, Layers3, MapPin, Sparkles } from 'lucide-react';
import './styles.css';

const concepts = [
  { id: '01', type: 'ECOMMERCE · CONCEPT', title: 'Everyday Goods', desc: 'A considered storefront for a modern essentials brand.', theme: 'shop', label: 'OBJECTS FOR SLOW LIVING' },
  { id: '02', type: 'DASHBOARD · CONCEPT', title: 'Northstar Finance', desc: 'A calmer way to understand money and momentum.', theme: 'finance', label: 'YOUR MONEY, IN FOCUS' },
  { id: '03', type: 'HEALTHCARE · CONCEPT', title: 'Goodwell Clinic', desc: 'A welcoming digital front door to better care.', theme: 'health', label: 'CARE THAT FEELS CLOSER' },
  { id: '04', type: 'LOGISTICS · CONCEPT', title: 'Swiftmove', desc: 'A clear, reassuring journey from pickup to doorstep.', theme: 'travel', label: 'YOUR DELIVERY, AT A GLANCE' },
];

const stack = ['React', 'JavaScript', 'HTML & CSS', 'Responsive UI', 'Vite', 'Accessibility'];

function ProjectPreview({ theme, label }) {
  return (
    <div className={`preview preview-${theme}`} aria-hidden="true">
      <div className="preview-top"><span className="preview-brand">{theme === 'shop' ? 'everyday.' : theme === 'finance' ? 'northstar' : theme === 'health' ? 'goodwell' : 'swiftmove'}</span><span className="preview-menu">☰</span></div>
      <div className="preview-content">
        <div className="preview-headline">{label}</div>
        {theme === 'shop' && <><div className="shop-tiles"><i /><i /><i /></div><div className="preview-button">EXPLORE THE EDIT <ArrowRight size={8} /></div></>}
        {theme === 'finance' && <><div className="balance"><small>TOTAL BALANCE</small><b>$12,840<span>.50</span></b></div><div className="chart"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div><div className="chart-base" /></>}
        {theme === 'health' && <><div className="health-row"><div className="health-image" /><div className="health-lines"><i /><i /><i /></div></div><div className="preview-button">BOOK A VISIT <ArrowRight size={8} /></div></>}
        {theme === 'travel' && <><div className="trip-map"><span className="map-route" /><span className="map-pin pin-one" /><span className="map-pin pin-two" /></div><div className="trip-status"><span className="status-dot" /> ON THE WAY <b>2:45 PM</b></div></>}
      </div>
    </div>
  );
}

function ProjectCard({ project }) {
  return (
    <article className="project-card">
      <a className="project-preview-link" href="#contact" aria-label={`Ask about a project like ${project.title}`}>
        <ProjectPreview theme={project.theme} label={project.label} />
        <span className="project-arrow"><ArrowUpRight size={16} /></span>
      </a>
      <div className="project-meta"><span>{project.type}</span><span>{project.id}</span></div>
      <h3>{project.title}</h3>
      <p>{project.desc}</p>
    </article>
  );
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  return (
    <main className="site-shell" id="top">
      <div className="ambient ambient-one" aria-hidden="true" /><div className="ambient ambient-two" aria-hidden="true" />
      <div className="site-layout">
        <div className="left-column">
          <section className="hero-card card" id="about">
            <header className="topbar">
              <a href="#top" className="brand" aria-label="Rogelio Bailon home">Rogelio<span>.</span></a>
              <nav className={menuOpen ? 'navigation navigation-open' : 'navigation'} aria-label="Main navigation">
                <a href="#about" onClick={closeMenu}>About me</a><a href="#work" onClick={closeMenu}>Projects</a><a href="#contact" onClick={closeMenu}>Contact</a>
              </nav>
              <a className="nav-cta" href="#contact">Let’s talk <ArrowUpRight size={14} /></a>
              <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}>{menuOpen ? <X /> : <Menu />}</button>
            </header>
            <div className="hero-details">
              <div className="hero-stat"><strong>WEB</strong><span>Developer</span></div>
              <div className="hero-stat"><strong>PH</strong><span>Based in the Philippines</span></div>
              <div className="hero-tags"><span>React</span><span>Web apps</span><span>Responsive UI</span><span>Frontend</span></div>
              <a href="#work" className="scroll-seal" aria-label="Scroll to selected concepts"><span>SCROLL TO EXPLORE · SCROLL TO EXPLORE ·</span><i><ArrowDown size={16} /></i></a>
            </div>
            <div className="hero-role"><Code2 size={25} strokeWidth={1.6} /><span>WEB<br />DEVELOPER</span></div>
            <div className="hero-intro"><span className="hello-star">✳</span><p>Hey, I’m Rogelio — I build thoughtful websites and digital experiences that make the useful feel effortless.</p></div>
            <div className="hero-title"><span>I AM</span><span>ROGELIO<span className="hero-period">.</span></span></div>
            <div className="portrait-wrap"><img src="/images/portrait-cutout.jpg" alt="Illustrative portrait placeholder for Rogelio Bailon" /></div>
            <div className="hero-side-title">DIGITAL EXPERIENCES, BUILT WITH CARE.</div>
            <div className="hero-bottomline"><span>DESIGN-MINDED DEVELOPMENT</span><span>01 / 04</span></div>
          </section>

          <section className="about-card card">
            <div className="about-copy">
              <span className="kicker"><i /> A LITTLE ABOUT ME</span>
              <h2>Curious by nature.<br /><em>Developer by craft.</em></h2>
              <p>I’m Rogelio Bailon, a web developer who enjoys turning ideas into clear, useful experiences. I care about thoughtful details, accessible interfaces, and the small decisions that make a site feel easy to use.</p>
              <div className="about-location"><MapPin size={14} /> CALABARZON, PHILIPPINES</div>
            </div>
            <div className="about-highlights">
              <div className="highlight-card highlight-feature"><span className="highlight-icon"><Code2 size={17} /></span><strong>React<br />& Vite</strong><small>MY EVERYDAY BUILDING BLOCKS</small></div>
              <div className="highlight-card highlight-note"><span className="note-star">✳</span><p>Good websites don’t just look right. They make the next step feel obvious.</p></div>
              <div className="highlight-stats"><div><strong>01</strong><span>Thoughtful<br />interfaces</span></div><div><strong>∞</strong><span>Room to<br />keep learning</span></div></div>
            </div>
            <div className="about-orbit" aria-hidden="true" />
          </section>

          <section className="tools-card card">
            <div className="tools-heading"><span className="kicker"><i /> THE TOOLKIT</span><span className="tools-flower"><Sparkles size={19} /></span></div>
            <h2>Simple tools.<br /><em>Thoughtful results.</em></h2>
            <div className="stack-list">{stack.map((item, index) => <span key={item}><b>0{index + 1}</b>{item}<Check size={13} /></span>)}</div>
          </section>
        </div>

        <aside className="right-column">
          <section className="projects-section card" id="work">
            <div className="projects-heading"><span className="kicker"><i /> EXPLORATIONS & CAPABILITIES</span><h2>Selected<br /><em>Projects.</em></h2><p>A few directions I love building in. These are concept explorations—not client work.</p></div>
            <div className="projects-grid">{concepts.map((project) => <ProjectCard key={project.id} project={project} />)}</div>
            <a className="view-all" href="#contact">Have a project in mind? <span><ArrowUpRight size={15} /></span></a>
          </section>

          <section className="trusted-card card">
            <div className="trusted-heading"><div><span className="kicker"><i /> MY TOOLKIT</span><h2>Good things<br />work <em>together.</em></h2></div><p>Comfortable working across the core building blocks of the web.</p></div>
            <div className="tool-logos"><span>React</span><span>JavaScript</span><span>HTML5</span><span>CSS3</span><span>Vite</span><span>Git</span><span>Responsive</span><span>Accessible</span></div>
          </section>

          <section className="contact-card card" id="contact">
            <div className="contact-photo"><img src="/images/workspace.jpg" alt="Laptop and hands at a desk" /></div>
            <div className="contact-content"><span className="kicker"><i /> OPEN TO GOOD IDEAS</span><h2>Let’s make<br />something <em>useful.</em></h2><p>Have a site, product, or interesting problem in mind? I’d love to hear about it.</p><a href="mailto:?subject=Let%27s%20build%20something%20great" className="contact-button">START A CONVERSATION <ArrowUpRight size={16} /></a></div>
            <div className="contact-footer"><span>ROGELIO BAILON · WEB DEVELOPER</span><a href="#top">BACK TO TOP ↑</a></div>
          </section>
        </aside>
      </div>
      <footer className="site-footer"><span>MADE WITH CURIOSITY <span>✳</span> AND REACT</span><span>© 2026 ROGELIO BAILON</span></footer>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
