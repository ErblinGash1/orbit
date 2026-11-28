import { profile } from '../config'
import Arrow from './Arrow'
import styles from './Contact.module.css'

export default function Contact() {
  return <>
    <section id="contact" className={styles.contact} aria-labelledby="contact-title">
      <div data-rise>
        <p className="mono">Contact</p>
        <h2 className="display" id="contact-title"><span>Let's build</span><span>something real.</span></h2>
        <p className={styles.lead}>Open to freelance work and junior full-stack roles.</p>
        <div className={styles.links}>
          <a className="button" href={'mailto:' + profile.email}>Email me <Arrow /></a>
          <a className="button outline" href={profile.github}>GitHub <Arrow /></a>
          {profile.linkedin && <a className="button outline" href={profile.linkedin}>LinkedIn <Arrow /></a>}
        </div>
      </div>
    </section>
    <footer className={styles.footer}>
      <span className="mono">© 2026 Erblin</span>
      <span className="mono">Imagery: <a href="https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/">NASA Black Marble</a> · <a href="https://s2maps.eu/">Sentinel-2 cloudless by EOX</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, modified Copernicus Sentinel data)</span>
    </footer>
  </>
}
