import Image from 'next/image';
import styles from './MerfectCredit.module.css';

export default function MerfectCredit({ label }: { label: string }) {
  return <a className={styles.credit} href="tel:+994773900028">
    <span className={styles.mark}>
      <Image src="/images/merfect-monogram.webp" width={28} height={15} unoptimized alt="" />
    </span>
    <span className={styles.details}>
      <span className={styles.label}>{label}</span>
      <span className={styles.signature}>
        <strong className={styles.brand}>merfect<span>.</span></strong>
        <span className={styles.phone}>+994 77 390 00 28</span>
      </span>
    </span>
  </a>;
}
