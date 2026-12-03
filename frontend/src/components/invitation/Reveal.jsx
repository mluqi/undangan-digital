import React from 'react';
import { motion } from 'framer-motion';
import {
  getFramerMotionPreset,
  resolveSectionDirection,
  useInvitationMotion,
  useMotionSection,
} from './MotionConfigContext';

/**
 * Reveal: Komponen animasi kemunculan elemen berbasis Framer Motion.
 * Mengikuti konfigurasi arah per komponen (`section` / `<MotionSection name="...">`)
 * atau arah global dari `InvitationMotionProvider` (`up`, `down`, `left`, `right`, `none`).
 */
export const Reveal = ({
  children,
  className = '',
  delay = 0,
  duration = 850,
  variant = 'fade-up',
  section = '',
  threshold = 0.08,
  as: Tag = 'div',
  style = {},
  ...rest
}) => {
  const motionConfig = useInvitationMotion();
  const contextSection = useMotionSection();
  const {
    duration: contextDuration,
    hasCustomDuration,
    ease,
    distance,
    scrollRootRef,
    replayTick,
  } = motionConfig;

  const sectionKey = section || contextSection || '';
  const effectiveDirection = resolveSectionDirection(motionConfig, sectionKey);

  const MotionTag =
    typeof Tag === 'string' && motion[Tag] ? motion[Tag] : motion.div;

  const preset = getFramerMotionPreset({
    direction: effectiveDirection,
    variant,
    distance,
  });

  const resolvedDuration = hasCustomDuration
    ? contextDuration
    : Math.max(0.25, (Number(duration) || 850) / 1000);
  const resolvedDelay = Math.max(0, (Number(delay) || 0) / 1000);
  const viewportAmount = Math.min(0.18, Math.max(0.03, Number(threshold) || 0.08));

  const viewportConfig = scrollRootRef
    ? { once: false, amount: viewportAmount, root: scrollRootRef }
    : { once: false, amount: viewportAmount };

  return (
    <MotionTag
      key={`${sectionKey}-${effectiveDirection}-${replayTick}`}
      initial={preset.initial}
      whileInView={preset.animate}
      viewport={viewportConfig}
      transition={{
        duration: resolvedDuration,
        delay: resolvedDelay,
        ease,
      }}
      data-motion-reveal="true"
      data-motion-section={sectionKey || undefined}
      data-motion-direction={effectiveDirection}
      data-reveal-variant={variant}
      className={className}
      style={style}
      {...rest}
    >
      {children}
    </MotionTag>
  );
};
