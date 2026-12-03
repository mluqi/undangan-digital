import { useEffect } from 'react';
import { animate } from 'framer-motion';
import {
  detectSectionKey,
  resolveSectionDirection,
  useInvitationMotion,
} from './MotionConfigContext';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const getFromOffset = (direction, distance) => {
  const distanceX = Math.round(distance * 1.2);
  switch (direction) {
    case 'down':
      return { x: 0, y: -distance };
    case 'left':
      return { x: -distanceX, y: 0 };
    case 'right':
      return { x: distanceX, y: 0 };
    case 'none':
      return { x: 0, y: 0 };
    case 'up':
    case 'default':
    default:
      return { x: 0, y: distance };
  }
};

/**
 * useScrollMotion
 * Memberi animasi masuk berbasis Framer Motion secara berurutan pada isi setiap <section>
 * saat di-scroll, mendukung konfigurasi arah per komponen (`motionSections`),
 * nested scroll preview container (`scrollRootRef`), serta replay otomatis saat masuk/keluar layar.
 */
export const useScrollMotion = (rootRef, enabled = true) => {
  const motionConfig = useInvitationMotion();
  const {
    direction,
    sections,
    duration,
    hasExplicitMotion,
    ease,
    distance,
    scrollRootRef,
    replayTick,
  } = motionConfig;
  const sectionsKey = JSON.stringify(sections || {});

  // Kunci scroll halaman saat cover undangan masih aktif (!enabled)
  useEffect(() => {
    const root = rootRef?.current;
    const isEmbeddedPreview = Boolean(
      root?.closest?.('.builder-phone-viewport, [data-invitation-preview="true"]') ||
        (typeof document !== 'undefined' &&
          document.querySelector('.builder-phone-viewport, [data-invitation-preview="true"]'))
    );

    if (isEmbeddedPreview) {
      if (root) {
        root.style.maxHeight = !enabled ? '100%' : '';
        root.style.overflow = !enabled ? 'hidden' : '';
      }
      return () => {
        if (root) {
          root.style.maxHeight = '';
          root.style.overflow = '';
        }
      };
    }

    if (!enabled) {
      const origBodyOverflow = document.body.style.overflow;
      const origHtmlOverflow = document.documentElement.style.overflow;
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';

      if (root) {
        root.style.maxHeight = '100vh';
        root.style.overflow = 'hidden';
      }

      const preventWheel = (e) => {
        // Cegah wheel scroll menembus cover
        e.preventDefault();
      };

      window.addEventListener('wheel', preventWheel, { passive: false });

      return () => {
        document.body.style.overflow = origBodyOverflow;
        document.documentElement.style.overflow = origHtmlOverflow;
        window.removeEventListener('wheel', preventWheel);
        if (root) {
          root.style.maxHeight = '';
          root.style.overflow = '';
        }
      };
    } else {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      if (root) {
        root.style.maxHeight = '';
        root.style.overflow = '';
      }
    }
  }, [rootRef, enabled]);

  useEffect(() => {
    const root = rootRef.current;
    if (!enabled || !root) return undefined;
    if (!hasExplicitMotion && prefersReducedMotion()) return undefined;

    const allSections = Array.from(root.querySelectorAll('section')).filter(
      (section) => getComputedStyle(section).position !== 'fixed'
    );

    const targets = [];
    allSections.forEach((section, secIdx) => {
      const sectionKey = detectSectionKey(section, secIdx, allSections.length);
      const sectionDirection = resolveSectionDirection(
        { direction, sections },
        sectionKey
      );
      const { x: fromX, y: fromY } = getFromOffset(sectionDirection, distance);
      const fromTransform = `translate3d(${fromX}px, ${fromY}px, 0px)`;

      Array.from(section.children).forEach((child, i) => {
        const tag = child.tagName.toLowerCase();
        if (
          tag === 'svg' ||
          tag === 'style' ||
          getComputedStyle(child).position === 'absolute' ||
          child.hasAttribute('data-motion-reveal') ||
          child.querySelector('[data-motion-reveal]') ||
          child.classList.contains('reveal') ||
          child.querySelector('.reveal')
        ) {
          return;
        }
        if (child.classList.contains('grid') && child.children.length > 1) {
          Array.from(child.children).forEach((item, j) => {
            if (
              !item.hasAttribute('data-motion-reveal') &&
              !item.querySelector('[data-motion-reveal]') &&
              !item.classList.contains('reveal') &&
              !item.querySelector('.reveal')
            ) {
              targets.push({
                el: item,
                delay: Math.min(j, 6) * 80,
                fromX,
                fromY,
                fromTransform,
                sectionKey,
                sectionDirection,
              });
            }
          });
        } else {
          targets.push({
            el: child,
            delay: Math.min(i, 3) * 80,
            fromX,
            fromY,
            fromTransform,
            sectionKey,
            sectionDirection,
          });
        }
      });
    });

    if (targets.length === 0) return undefined;

    const targetMetaMap = new Map();
    const activeControlsMap = new Map();
    const motionDuration = Math.max(0.25, Number(duration) || 0.85);
    const observerRoot = scrollRootRef?.current || null;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target;
          const meta = targetMetaMap.get(el);
          if (!meta) return;

          if (entry.isIntersecting) {
            if (meta.visible) return;
            meta.visible = true;
            activeControlsMap.get(el)?.stop?.();

            const controls = animate(
              el,
              {
                opacity: [0, 1],
                x: [meta.fromX, 0],
                y: [meta.fromY, 0],
              },
              {
                duration: motionDuration,
                delay: meta.delay / 1000,
                ease,
              }
            );
            activeControlsMap.set(el, controls);
          } else if (meta.visible) {
            meta.visible = false;
            activeControlsMap.get(el)?.stop?.();
            el.style.opacity = '0';
            el.style.transform = meta.fromTransform;
          }
        });
      },
      {
        root: observerRoot,
        threshold: 0.06,
        rootMargin: '0px 0px -4% 0px',
      }
    );

    targets.forEach(({ el, delay, fromX, fromY, fromTransform, sectionKey, sectionDirection }) => {
      targetMetaMap.set(el, {
        delay,
        fromX,
        fromY,
        fromTransform,
        visible: false,
      });
      el.style.opacity = '0';
      el.style.transform = fromTransform;
      el.style.willChange = 'opacity, transform';
      el.setAttribute('data-motion-scroll', sectionDirection);
      el.setAttribute('data-motion-section', sectionKey);
      io.observe(el);
    });

    return () => {
      io.disconnect();
      activeControlsMap.forEach((ctrl) => ctrl?.stop?.());
      activeControlsMap.clear();
      targets.forEach(({ el }) => {
        el.style.opacity = '';
        el.style.transform = '';
        el.style.willChange = '';
        el.removeAttribute('data-motion-scroll');
        el.removeAttribute('data-motion-section');
      });
    };
  }, [
    rootRef,
    enabled,
    direction,
    sectionsKey,
    duration,
    hasExplicitMotion,
    ease,
    distance,
    scrollRootRef,
    replayTick,
  ]);
};

/**
 * useParallax
 * Elemen dengan atribut data-parallax bergeser pelan berlawanan arah scroll.
 * Gunakan pada <img> di dalam wadah overflow-hidden, beri class scale-110 agar tidak ada celah.
 */
export const useParallax = (rootRef, enabled = true, strength = 0.14) => {
  useEffect(() => {
    const root = rootRef.current;
    if (!enabled || !root || prefersReducedMotion()) return undefined;
    const els = Array.from(root.querySelectorAll('[data-parallax]'));
    if (!els.length) return undefined;

    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      els.forEach((el) => {
        const rect = el.parentElement.getBoundingClientRect();
        if (rect.bottom < -100 || rect.top > vh + 100) return;
        const offset = (rect.top + rect.height / 2 - vh / 2) * -strength;
        el.style.translate = `0 ${offset.toFixed(1)}px`;
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
      els.forEach((el) => {
        el.style.translate = '';
      });
    };
  }, [rootRef, enabled, strength]);
};
