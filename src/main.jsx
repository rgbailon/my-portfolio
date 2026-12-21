import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDownRight, ArrowUpRight, Code2, Menu, X, Sparkles, Layers3 } from 'lucide-react';
import './styles.css';

const projects = [
  { number: '01', category: 'DIGITAL COMMERCE', title: 'A better way to shop.', text: 'Fast, considered storefronts that make the path from discovery to checkout feel effortless.', tags: ['React', 'Commerce', 'UX'], image: '/images/workspace.jpg', className: 'project-wide' },
  { number: '02', category: 'PRODUCT EXPERIENCE', title: 'Clarity for complex tools.', text: 'Thoughtful dashboards that turn dense information into simple, useful decisions.', tags: ['Frontend', 'Product UI'], image: '/images/hero-developer.jpg', className: 'project-tall' },
  { number: '03', category: 'CREATIVE DEVELOPMENT', title: 'A portfolio with a point of view.', text: 'Distinctive, responsive web experiences with the details that make a brand feel its own.', tags: ['Creative code', 'Responsive'], image: '/images/workspace.jpg', className: 'project-small' },
];

const skills = ['React & modern JavaScript', 'Responsive interface development', 'Accessible, semantic HTML', 'Design systems & component libraries', 'Performance and quality'];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  return (
    <main className="page-shell">
      <div className="backdrop-lines" aria-hidden="true" />
      <div className="portfolio-grid">
        <section className="panel cover" id="top">
          <div className="cover-top">
            <a className="wordmark" href="#top" aria-label="Rogelio Bailon home"><span>ROGELIO</span><span>BAILON</span></a>
            <span className="micro-link">INDEPENDENT<br />WEB DEVELOPER</span>
            <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}>{menuOpen ? <X /> : <Menu />}</button>
            <nav className={menuOpen ? 'nav-links open' : 'nav-links'} aria-label="Main navigation">
              <a href="#about" onClick={closeMenu}>About</a><a href="#work" onClick={closeMenu}>Work</a><a href="#contact" onClick={closeMenu}>Contact</a>
            </nav>
            <span className="orbit orbit-cover" aria-hidden="true" />
          </div>
          <div className="cover-photo"><img src="/images/hero-developer.jpg" alt="Black and white editorial portrait of a developer at work" /></div>
          <div className="cover-title"><span>WEB</span><span>DEVELOPER<span className="period">.</span></span></div>
          <div className="cover-bottom">
            <p>Design-minded development<br />for the modern web.</p>
            <a className="round-link" href="#work" aria-label="Explore selected work"><ArrowDownRight size={23} /></a>
          </div>
          <div className="stripe stripe-cover" aria-hidden="true" />
          <span className="cover-index">RB — 2025 / 26</span>
        </section>

        <section className="panel intro" id="about">
          <div className="intro-ornaments"><span className="orbit orbit-intro" /><span className="stripe stripe-intro" /></div>
          <div className="intro-copy">
            <p className="eyebrow"><span className="gold-dot" /> A LITTLE ABOUT ME</p>
            <h1>Thoughtful code.<br />Memorable digital<br /><em>experiences.</em></h1>
            <p className="intro-body">I’m Rogelio Bailon, a web developer who brings design and technology together. I build polished, reliable websites that feel just as good to use as they look.</p>
            <a className="text-link" href="#contact">LET’S MAKE SOMETHING <ArrowUpRight size={15} /></a>
          </div>
          <div className="intro-photo"><img src="/images/workspace.jpg" alt="Hands working at a laptop" /></div>
          <div className="intro-side-label">BUILDING FOR THE WEB — WITH CARE</div>
          <div className="intro-footer"><span>BASED IN THE PHILIPPINES</span><span>OPEN TO GOOD IDEAS <span className="live-dot" /></span></div>
        </section>

        <section className="panel experience">
          <div className="section-heading"><p className="eyebrow"><span className="gold-dot" /> WHAT I BRING</p><h2>Working<br />together<span className="period">.</span></h2></div>
          <div className="experience-list">
            {[
              ['01', 'Frontend development', 'Clean, maintainable React interfaces built with attention to detail.'],
              ['02', 'Responsive by default', 'Experiences that work beautifully across phones, tablets, and desktops.'],
              ['03', 'Design-minded thinking', 'A close eye for typography, rhythm, color, and the little things.'],
              ['04', 'Reliable delivery', 'Accessible, performant foundations made to grow with your product.'],
            ].map(([num, title, description]) => <article className="experience-item" key={num}><span className="item-number">{num}</span><div><h3>{title}</h3><p>{description}</p></div><ArrowUpRight className="item-arrow" size={17} /></article>)}
          </div>
          <div className="experience-photo"><img src="/images/hero-developer.jpg" alt="Developer thinking through a new project" /></div>
          <div className="experience-caption"><span>THE DETAILS MATTER</span><Code2 size={20} /></div>
          <span className="experience-year">2025<br />—<br />2026</span>
          <div className="stripe stripe-exp" aria-hidden="true" />
        </section>

        <section className="panel work" id="work">
          <div className="work-header">
            <div><p className="eyebrow"><span className="gold-dot" /> SELECTED CAPABILITIES</p><h2>Good work<br />makes itself <em>felt.</em></h2></div>
            <p className="work-intro">From the first sketch to the final detail, I care about making the web more useful, intuitive, and human.</p>
          </div>
          <div className="project-grid">
            {projects.map((project) => <article className={`project-card ${project.className}`} key={project.number}>
              <div className="project-image"><img src={project.image} alt="" /><span className="project-num">{project.number}</span><a href="#contact" className="project-arrow" aria-label={`Discuss a ${project.category.toLowerCase()} project`}><ArrowUpRight size={19} /></a></div>
              <div className="project-info"><p className="project-category">{project.category}</p><h3>{project.title}</h3><p className="project-text">{project.text}</p><div className="tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div></div>
            </article>)}
          </div>
          <div className="work-note"><span className="note-icon"><Layers3 size={18} /></span><p>GOOD WORK IS A TEAM SPORT. <span>Have a project in mind? Let’s shape it together.</span></p><a href="#contact" aria-label="Go to contact"><ArrowUpRight size={19} /></a></div>
          <div className="stripe stripe-work" aria-hidden="true" />
          <span className="work-vertical">MAKE IT USEFUL — MAKE IT LAST</span>
        </section>

        <section className="panel skills" aria-labelledby="skills-title">
          <p className="eyebrow"><span className="gold-dot" /> MY TOOLKIT</p>
          <h2 id="skills-title">Built with<br /><em>intention.</em></h2>
          <p className="skills-lead">A flexible toolkit for turning ideas into clear, capable web experiences.</p>
          <ul>{skills.map((skill, i) => <li key={skill}><span>0{i + 1}</span>{skill}<ArrowUpRight size={14} /></li>)}</ul>
          <div className="skills-mark"><Sparkles size={18} /><span>CURIOUS BY NATURE</span></div>
          <span className="orbit orbit-skills" aria-hidden="true" />
        </section>

        <section className="panel thankyou" id="contact">
          <div className="thankyou-top"><span className="eyebrow"><span className="gold-dot" /> YOUR NEXT CHAPTER</span><span className="availability"><span className="live-dot" /> AVAILABLE FOR PROJECTS</span></div>
          <div className="thankyou-image"><img src="/images/hero-developer.jpg" alt="A thoughtful moment at work" /><div className="image-stamp">GOOD<br />IDEAS<br /><span>START HERE</span></div></div>
          <div className="thankyou-copy"><p className="eyebrow">HAVE SOMETHING IN MIND?</p><h2>Let’s build<br />what’s <em>next.</em></h2><a className="contact-link" href="mailto:?subject=Let%27s%20build%20something%20great">START A CONVERSATION <ArrowUpRight size={18} /></a></div>
          <div className="thankyou-footer"><span>ROGELIO BAILON © 2025</span><a href="#top">BACK TO TOP ↑</a></div>
          <span className="orbit orbit-thanks" aria-hidden="true" /><div className="stripe stripe-thanks" aria-hidden="true" />
        </section>
      </div>
      <footer className="site-footer"><span>INDEPENDENTLY BUILT WITH CARE</span><span>RB — WEB DEVELOPER</span><a href="#top">SCROLL TO TOP ↑</a></footer>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
