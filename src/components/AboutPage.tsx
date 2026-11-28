import Image from 'next/image';
import { Onest } from 'next/font/google';
import type { SiteCopy } from '@/lib/messages/az';
import { sitePath, type Locale } from '@/lib/locales';
import { getAboutCopy } from '@/lib/about-copy';
import { whatsapp } from '@/lib/contact';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';
import ContactBanner from './ContactBanner';
import AboutReveal from './AboutReveal';
import AboutStory from './AboutStory';
import Steps from './Steps';
import ButtonArrow from './ButtonArrow';
import styles from './AboutPage.module.css';

const onest = Onest({ subsets: ['latin'], display: 'swap' });

export default function AboutPage({ locale, copy }: { locale: Locale; copy: SiteCopy }) {
  const about = getAboutCopy(locale);
  const homePath = sitePath(locale);

  return (
    <div className={styles.page} id="top">
      <SiteHeader locale={locale} page="about" copy={copy.nav} />
      <AboutReveal>
        <section className={`hero ${styles.hero} ${onest.className}`} aria-labelledby="about-title">
          <picture>
            <source media="(max-width: 640px)" srcSet="/images/about-concrete-flanges-mobile.webp" />
            <Image
              className={`hero-sky ${styles.heroImage}`}
              src="/images/about-concrete-flanges.webp"
              alt={about.heroAlt}
              fill
              sizes="(max-aspect-ratio: 3/2) 170svh, 100vw"
              fetchPriority="high"
              loading="eager"
            />
          </picture>
          <div className={`hero-shade ${styles.heroShade}`} aria-hidden="true" />
          <div className="hero-copy">
            <nav className={styles.breadcrumb} aria-label={copy.nav.about}>
              <a href={homePath}>{about.breadcrumbHome}</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{copy.nav.about}</span>
            </nav>
            <h1 id="about-title">{about.heroTitle}</h1>
            <div className="hero-details">
              <p>{about.heroIntro}</p>
              <div className="hero-actions">
                <a className="hero-book" href="#sifaris">{about.heroCta}<ButtonArrow /></a>
              </div>
            </div>
          </div>
        </section>

        <div className={styles.editorial}>
          <AboutStory about={about} />
          <section className={styles.servicesSection} id="principles" aria-labelledby="applications-title">
            <div className={styles.container}>
              <div className={styles.servicesIntro}>
                <h2 id="applications-title">{about.applicationsTitle}</h2>
                <p className={styles.statement} data-about-text>
                  {about.applicationsIntro.split(' ').map((word, index) => <span key={index} data-about-word>{word}{' '}</span>)}
                </p>
              </div>
              <ul className={styles.servicesList}>
                {copy.services.items.map(([title], index) => (
                  <li key={title}>
                    <h3>{title}</h3>
                    <p>{about.serviceDetails[index]}</p>
                  </li>
                ))}
              </ul>
              <div className={styles.servicesLinks}>
                <a href={`${homePath}#neticeler`}>{about.resultsLink}<ButtonArrow /></a>
                <a href={sitePath(locale, 'technology')}>{about.technologyLink}<ButtonArrow /></a>
              </div>
            </div>
          </section>
          <Steps label={about.processLabel} title={about.processTitle} titles={about.process} details={about.processDetails} />
          <section className={styles.equipmentSection} aria-labelledby="equipment-title">
            <div className={`${styles.container} ${styles.equipment}`}>
              <div>
                <h2 id="equipment-title">{about.equipment.title}</h2>
                <p>{about.equipment.description}</p>
              </div>
              <a href={`${whatsapp}?text=${encodeURIComponent(copy.home.equipmentInquiry)}`}>
                {copy.home.equipmentCta}<ButtonArrow />
              </a>
            </div>
          </section>
        </div>
        <ContactBanner copy={copy} />
      </AboutReveal>
      <SiteFooter locale={locale} copy={copy} />
    </div>
  );
}
