import Image from 'next/image';
import { Manrope } from 'next/font/google';
import type { SiteCopy } from '@/lib/messages/az';
import { phone } from '@/lib/contact';
import { sitePath, type Locale } from '@/lib/locales';
import { PhoneIcon } from './SiteHeader';
import BookingForm from './BookingForm';
import styles from './ContactBanner.module.css';

const manrope = Manrope({ preload: false, display: 'swap' });

export default function ContactBanner({ copy, locale }: { copy: SiteCopy; locale: Locale }) {
  return <section id="sifaris" className={`${styles.banner} ${manrope.className}`} aria-labelledby="booking-title" tabIndex={-1}>
    <div className={styles.media}><Image className={styles.image} src="/images/technology-cta.webp" fill sizes="(max-width: 900px) 100vw, 72vw" alt={copy.technology.contactAlt} /></div>
    <div className={styles.shade} />
    <div className={styles.layout}>
      <div className={styles.content} data-motion-reveal>
        <h2 id="booking-title">{copy.booking.title}</h2>
        <p>{copy.booking.intro}</p>
        <a className={styles.call} href={phone}><PhoneIcon /><span>+994 55 390 00 28</span></a>
      </div>
      <BookingForm copy={copy.booking} privacyHref={sitePath(locale, 'privacy')} privacyLabel={copy.privacy.title} />
    </div>
  </section>;
}
