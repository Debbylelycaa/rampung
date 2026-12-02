import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../../../hooks/usePrefersReducedMotion';
import { cx } from '../../../utils/cx';
import Logo from '../../layout/Logo/Logo';
import HeroScene from '../HeroScene/HeroScene';
import { HERO_SCENES } from '../HeroScene/scenes';
import { FloatingChecklist, FloatingTaskCard } from './HeroCards';
import { useHeroPointer } from './useHeroPointer';
import styles from './AuthHero.module.css';

const TAGLINE = ['Plan it.', 'Split it.', 'Submit it.'];
const SLIDE_DURATION = 6000;

/**
 * Panel ilustrasi di halaman login dan aktivasi.
 */
export default function AuthHero({ overline, description }) {
  const heroRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  useHeroPointer(heroRef);

  useEffect(() => {
    if (isPaused || prefersReducedMotion) {
      return undefined;
    }
    const timer = setInterval(() => {
      setActiveIndex((index) => (index + 1) % HERO_SCENES.length);
    }, SLIDE_DURATION);
    return () => clearInterval(timer);
  }, [isPaused, prefersReducedMotion]);

  return (
    <section
      ref={heroRef}
      className={styles.hero}
      onPointerEnter={() => setIsPaused(true)}
      onPointerLeave={() => setIsPaused(false)}
      aria-label="Tentang Rampung"
    >
      {HERO_SCENES.map((scene, index) => (
        <HeroScene
          key={scene.name}
          scene={scene}
          className={cx(styles.scene, index === activeIndex && styles.sceneActive)}
        />
      ))}

      <span className={styles.spotlight} aria-hidden="true" />

      <div className={styles.top}>
        <Logo variant="light" />
        <span className={styles.chip}>Untuk tugas kelompok mahasiswa</span>
      </div>

      <div className={styles.parallaxFar}>
        <FloatingChecklist />
      </div>
      <div className={styles.parallaxNear}>
        <FloatingTaskCard />
      </div>

      <div className={styles.copy}>
        <p className={styles.overline}>{overline}</p>
        <h2 className={styles.tagline}>
          {TAGLINE.map((line, index) => (
            <span key={line} className={cx(index === activeIndex && styles.taglineActive)}>
              {line}
            </span>
          ))}
        </h2>
        <p className={styles.description}>{description}</p>
      </div>

      <div className={styles.dots}>
        {HERO_SCENES.map((scene, index) => (
          <button
            key={scene.name}
            type="button"
            className={cx(styles.dot, index === activeIndex && styles.dotActive)}
            onClick={() => setActiveIndex(index)}
            aria-label={`Tampilkan slide ${index + 1}`}
            aria-current={index === activeIndex}
          />
        ))}
      </div>

      <span className={styles.cursor} aria-hidden="true" />
    </section>
  );
}
