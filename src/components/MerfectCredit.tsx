import Image from 'next/image';
import styles from './MerfectCredit.module.css';

const email = 'merfectoo@gmail.com';

export default function MerfectCredit({ label, className }: { label: string; className: string }) {
  return <a className={[styles.credit, className].join(' ')} href={`mailto:${email}`}>
    <span className={styles.mark}>
      <Image src="/images/merfect-monogram.webp" width={28} height={15} unoptimized alt="" />
    </span>
    <span className={styles.details}>
      <span className={styles.label}>{label}</span>
      <span className={styles.signature}>
        <strong className={styles.brand}>merfect<span>.</span></strong>
        <span className={styles.email}>{email}</span>
      </span>
    </span>
  </a>;
}
