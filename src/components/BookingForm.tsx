'use client';

import { useSyncExternalStore, type FormEvent } from 'react';
import { Onest } from 'next/font/google';
import Link from 'next/link';
import type { SiteCopy } from '@/lib/messages/az';
import { whatsapp } from '@/lib/contact';
import styles from './ContactBanner.module.css';
import ButtonArrow from './ButtonArrow';

const onest = Onest({ subsets: ['latin'], display: 'swap' });
const subscribe = () => () => {};

export default function BookingForm({ copy, privacyHref, privacyLabel }: {
  copy: SiteCopy['booking'];
  privacyHref: string;
  privacyLabel: string;
}) {
  // Keep personal fields disabled until React can intercept form submission.
  const isReady = useSyncExternalStore(subscribe, () => true, () => false);

  function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const fields = [[copy.name, data.get('name')], [copy.surface, data.get('surface')], [copy.area, data.get('area')], [copy.notes, data.get('notes')]];
    const message = [copy.messageTitle, ...fields.filter(([, value]) => String(value ?? '').trim()).map(([label, value]) => `${label}: ${String(value).trim()}`)].join('\n');
    window.location.assign(`${whatsapp}?text=${encodeURIComponent(message)}`);
  }

  return <form className={`${styles.form} ${onest.className}`} onSubmit={submitRequest} aria-label={copy.title}>
    <fieldset className={styles.fields} disabled={!isReady}>
      <label><span className={styles.label}>{copy.name}</span><input name="name" autoComplete="name" required maxLength={100} placeholder={copy.namePlaceholder} /></label>
      <label><span className={styles.label}>{copy.surface}</span><select name="surface" required defaultValue=""><option value="" disabled>{copy.chooseSurface}</option>{copy.surfaces.map((surface) => <option key={surface}>{surface}</option>)}</select></label>
      <label className={styles.full}><span className={styles.label}>{copy.area}<span className={styles.optional}>{copy.optional}</span></span><input name="area" maxLength={80} placeholder={copy.areaPlaceholder} /></label>
      <label className={styles.full}><span className={styles.label}>{copy.notes}<span className={styles.optional}>{copy.optional}</span></span><textarea name="notes" rows={3} maxLength={1500} placeholder={copy.notesPlaceholder} /></label>
    </fieldset>
    {isReady
      ? <button className={styles.submit} type="submit"><span>{copy.submit}</span><ButtonArrow /></button>
      : <a className={styles.submit} href={whatsapp}><span>{copy.openWhatsApp}</span><ButtonArrow /></a>}
    <p className={styles.notice}>
      {copy.notice}{' '}<Link prefetch={false} href={privacyHref}>{privacyLabel}</Link>
    </p>
  </form>;
}
