import styles from './About.module.css'

const facts = [
  ['Based in', 'Prishtina, Kosovo'],
  ['Self-taught', 'Full-stack'],
  ['Currently learning', 'Java · Spring Boot · Linux · Docker'],
]

export default function About() {
  return <section id="about" className={styles.about} aria-labelledby="about-title">
    <div data-rise>
      <h2 id="about-title" className="section-title">About</h2>
      <dl>
        {facts.map(([label, value]) => <div key={label}><dt className="mono">{label}</dt><dd>{value}</dd></div>)}
      </dl>
    </div>
    <div className={styles.copy} data-rise>
      <p>I'm a self-taught developer from Kosovo. I learned by building real products: multi-tenant SaaS platforms, a project management tool and a QR menu builder, each shipped end to end.</p>
      <p>I care about interfaces that feel considered, backends that stay boring and reliable, and being honest about what I know and what I'm still learning.</p>
    </div>
  </section>
}
