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
import ServicesShowcase from './ServicesShowcase';
import Steps from './Steps';
import ButtonArrow from './ButtonArrow';
import styles from './AboutPage.module.css';

const onest = Onest({ subsets: ['latin'], display: 'swap' });

export default function AboutPage({ locale, copy }: { locale: Locale; copy: SiteCopy }) {
  const about = getAboutCopy(locale);
  const homePath = sitePath(locale);

  return (
    <div className={styles.page} id="top">
      <SiteHeader locale={locale} page="about" copy={copy.nav} bookingLabel={copy.footer.booking} />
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
          <section className={styles.principles} id="principles" aria-labelledby="principles-title">
            <div className={styles.container}>
              <div className={styles.principlesIntro}>
                <h2 id="principles-title">{about.principles.title}</h2>
                <p className={styles.statement} data-about-text>
                  {about.principles.statement.split(' ').map((word, index) => <span key={index} data-about-word>{word}{' '}</span>)}
                </p>
              </div>
              <div className={styles.values}>
                {about.principles.values.map(({ title, text }) => (
                  <article key={title}>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
          <AboutStory about={about} />
          <ServicesShowcase
            copy={{
              ...copy.services,
              link: about.technologyLink,
              items: copy.services.items.map(([title, description], index) => [title, about.serviceDetails[index] ?? description]),
            }}
            technologyPath={sitePath(locale, 'technology')}
            overview={{
              title: about.applicationsTitle,
              description: about.applicationsIntro,
              resultsHref: `${homePath}#neticeler`,
              resultsLabel: about.resultsLink,
            }}
          />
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
        <ContactBanner copy={copy} locale={locale} />
      </AboutReveal>
      <SiteFooter locale={locale} copy={copy} />
    </div>
  );
}
