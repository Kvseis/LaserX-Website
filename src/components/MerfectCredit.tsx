import Image from 'next/image';
import styles from './MerfectCredit.module.css';

export default function MerfectCredit({ label, className }: { label: string; className: string }) {
  return <div className={[styles.credit, className].join(' ')}>
    <span className={styles.mark}>
      <Image src="/images/merfect-monogram.webp" width={28} height={15} unoptimized alt="" />
    </span>
    <span className={styles.details}>
      <span className={styles.label}>{label}</span>
      <strong className={styles.brand}>merfect<span>.</span></strong>
    </span>
  </div>;
}
