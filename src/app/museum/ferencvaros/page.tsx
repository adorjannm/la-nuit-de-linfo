import type { Metadata } from 'next';
import { FerencvarosWalkthrough } from '@/features/walkthrough/ferencvaros-walkthrough';
import styles from '@/features/walkthrough/ferencvaros.module.css';

export const metadata: Metadata = {
  title: 'Ferencváros',
  description: 'Explore the history of Budapest’s Ferencváros and an imagined future under Mekk Úr.',
};

export default function FerencvarosPage() {
  return (
    <main id="main" className={`surface-night ${styles.page}`}>
      <div className={styles.room}>
        <header className={styles.header}>
          <p>Bonus exhibition</p>
          <h1 translate="no">Ferencváros</h1>
          <p className={styles.intro}>
            From Fradi’s Budapest roots to its European nights and a fictional decade of Champions League triumphs under Mekk Úr.
          </p>
        </header>
        <FerencvarosWalkthrough />
      </div>
    </main>
  );
}
