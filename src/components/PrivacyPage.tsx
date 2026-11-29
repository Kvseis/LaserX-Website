import { phone, whatsapp } from '@/lib/contact';
import type { Locale } from '@/lib/locales';
import type { SiteCopy } from '@/lib/messages/az';
import SiteFooter from './SiteFooter';
import SiteHeader from './SiteHeader';
import styles from './PrivacyPage.module.css';

export default function PrivacyPage({ locale, copy }: { locale: Locale; copy: SiteCopy }) {
  const { privacy } = copy;

  return <>
    <SiteHeader locale={locale} page="privacy" copy={copy.nav} bookingLabel={copy.footer.booking} />
    <main>
      <article className={styles.content}>
        <h1>{privacy.title}</h1>
        <section>
          <h2>{privacy.request.title}</h2>
          <p>{privacy.request.text}</p>
        </section>
        <section>
          <h2>{privacy.whatsapp.title}</h2>
          <p>{privacy.whatsapp.text}</p>
          <a href="https://www.whatsapp.com/legal/privacy-policy">{privacy.whatsapp.policyLabel}</a>
        </section>
        <section>
          <h2>{privacy.hosting.title}</h2>
          <p>{privacy.hosting.text}</p>
          <a href="https://vercel.com/legal/privacy-notice">{privacy.hosting.policyLabel}</a>
        </section>
        <section>
          <h2>{privacy.contact.title}</h2>
          <p>{privacy.contact.text}</p>
          <div className={styles.contacts}>
            <a href={phone}>+994 55 390 00 28</a>
            <a href={whatsapp}>{copy.booking.openWhatsApp}</a>
          </div>
        </section>
      </article>
    </main>
    <SiteFooter locale={locale} copy={copy} />
  </>;
}
