'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import BrandWordmark from './BrandWordmark';
import Link from 'next/link';
import { languageNames, locales, sitePath, type Locale, type SitePage } from '@/lib/locales';
import type { SiteCopy } from '@/lib/messages/az';
import WhatsAppLogo from './WhatsAppLogo';
import LanguageFlag from './LanguageFlag';
import { phone, whatsapp } from '@/lib/contact';

export function PhoneIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7.4 3.5 2.6 4.4-1.8 1.8c1.3 2.5 3.5 4.7 6 6l1.9-1.8 4.4 2.6-.5 3c-.2 1-1 1.7-2 1.7C9.6 20.7 3.3 14.4 2.8 6c-.1-1 .6-1.8 1.6-2l3-.5Z" /></svg>;
}

export default function SiteHeader({ locale, page, copy, bookingLabel }: {
  locale: Locale;
  page: SitePage;
  copy: SiteCopy['nav'];
  bookingLabel: SiteCopy['footer']['booking'];
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigationRef = useRef<HTMLElement>(null);
  const home = sitePath(locale);
  const sectionPrefix = page === 'home' ? '' : home;
  const links = [
    [copy.about, sitePath(locale, 'about')],
    [copy.services, `${sectionPrefix}#xidmetler`],
    [copy.results, `${sectionPrefix}#neticeler`],
    [copy.technology, sitePath(locale, 'technology')],
    [copy.benefits, `${sectionPrefix}#ustunlukler`],
  ];

  useEffect(() => {
    if (page !== 'home') return;
    let cancelled = false;
    let frame = 0;
    const alignHash = () => {
      if (!window.location.hash) return;
      void document.fonts.ready.then(() => {
        if (cancelled) return;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          frame = requestAnimationFrame(() => {
            document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'instant', block: 'start' });
          });
        });
      });
    };
    alignHash();
    window.addEventListener('hashchange', alignHash);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', alignHash);
    };
  }, [page, locale]);

  function navigateSection(event: MouseEvent<HTMLAnchorElement>, href: string) {
    setMenuOpen(false);
    if (!href.startsWith('#') || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    event.preventDefault();
    if (window.location.hash !== href) window.history.pushState(null, '', href);
    requestAnimationFrame(() => {
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
    });
  }

  function navigateHome(event: MouseEvent<HTMLAnchorElement>) {
    setMenuOpen(false);
    if (page !== 'home' || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (window.location.hash) window.history.replaceState(null, '', home);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  const bookingHref = page === 'privacy' ? `${home}#sifaris` : '#sifaris';
  const bookingLink = <a className="nav-book" href={bookingHref} onClick={(event) => navigateSection(event, bookingHref)}>
    {bookingLabel}<ArrowUpRight className="button-arrow" size={16} strokeWidth={1.8} aria-hidden="true" />
  </a>;

  return (
    <header className="site-header">
      <Link prefetch={false} className="wordmark nav-brand" href={home} aria-label={copy.home} onClick={navigateHome}>
        <BrandWordmark />
      </Link>
      <nav ref={navigationRef} id="main-navigation" className={menuOpen ? 'open' : ''} aria-label={copy.main}>
        {links.map(([label, href]) => href.includes('#')
          ? <a key={href} href={href} onClick={(event) => navigateSection(event, href)}>{label}</a>
          : <Link
            prefetch={false}
            key={href}
            href={href}
            aria-current={href === sitePath(locale, page) ? 'page' : undefined}
            onClick={() => setMenuOpen(false)}
          >{label}</Link>)}
        {bookingLink}
      </nav>
      <div className="nav-actions">
        <div className="nav-contact" role="group" aria-label={copy.contact}>
          <a className="nav-call" href={phone} aria-label={copy.callNumber} title={copy.call}>
            <PhoneIcon />
          </a>
          <a className="nav-whatsapp" href={whatsapp} aria-label={copy.whatsapp} title="WhatsApp">
            <WhatsAppLogo />
          </a>
        </div>
        <details
          className="language-switch"
          onBlur={(event) => {
            if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && event.currentTarget.open) {
              event.currentTarget.open = false;
              event.currentTarget.querySelector('summary')?.focus();
            }
          }}
        >
          <summary aria-label={`${locale.toUpperCase()} · ${copy.language}: ${languageNames[locale]}`}>
            <LanguageFlag locale={locale} />
            {locale.toUpperCase()}
            <svg className="language-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
          </summary>
          <ul>
            {locales.map((language) => (
              <li key={language}>
                <a
                  href={sitePath(language, page)}
                  hrefLang={language}
                  lang={language}
                  aria-current={language === locale ? 'page' : undefined}
                ><LanguageFlag locale={language} />{languageNames[language]}</a>
              </li>
            ))}
          </ul>
        </details>
        {bookingLink}
      </div>
      <button
        type="button"
        className="menu-button"
        aria-label={menuOpen ? copy.close : copy.open}
        aria-controls="main-navigation"
        aria-expanded={menuOpen}
        onClick={(event) => {
          setMenuOpen(!menuOpen);
          if (!menuOpen && event.detail === 0) {
            requestAnimationFrame(() => navigationRef.current?.querySelector('a')?.focus());
          }
        }}
      ><span /><span /></button>
    </header>
  );
}
