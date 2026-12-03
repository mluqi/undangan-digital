import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';

export const MOTION_DIRECTION_OPTIONS = [
  { value: 'default', label: 'Bawaan Tema (Otomatis)', shortLabel: 'Bawaan Tema' },
  { value: 'up', label: 'Dari Bawah ke Atas (↑)', shortLabel: 'Dari Bawah ↑' },
  { value: 'down', label: 'Dari Atas ke Bawah (↓)', shortLabel: 'Dari Atas ↓' },
  { value: 'left', label: 'Dari Kiri ke Kanan (→)', shortLabel: 'Dari Kiri →' },
  { value: 'right', label: 'Dari Kanan ke Kiri (←)', shortLabel: 'Dari Kanan ←' },
  { value: 'none', label: 'Tanpa Geser (Fade Halus)', shortLabel: 'Fade Halus' },
];

export const MOTION_DURATION_OPTIONS = [
  { value: '0.55', label: 'Cepat (0.55 detik)' },
  { value: '0.85', label: 'Normal / Elegan (0.85 detik)' },
  { value: '1.15', label: 'Lembut / Lambat (1.15 detik)' },
  { value: '1.45', label: 'Sinematik (1.45 detik)' },
];

export const MOTION_SECTION_COMPONENTS = [
  {
    key: 'hero',
    label: 'Pembuka / Hero & Kutipan',
    desc: 'Bagian awal setelah sampul dibuka beserta ayat / kutipan pembuka',
  },
  {
    key: 'couple',
    label: 'Profil Mempelai / Subjek Acara',
    desc: 'Foto & biodata kedua mempelai atau tokoh utama acara',
  },
  {
    key: 'events',
    label: 'Jadwal Acara & Countdown',
    desc: 'Save the Date, hitung mundur, detail lokasi, dress code & seat plan',
  },
  {
    key: 'gallery',
    label: 'Galeri Foto & Video',
    desc: 'Koleksi foto prewedding dan pemutar video',
  },
  {
    key: 'stories',
    label: 'Kisah Cinta (Love Story)',
    desc: 'Timeline perjalanan cerita pasangan',
  },
  {
    key: 'gift',
    label: 'Amplop Digital & Kado',
    desc: 'Kartu rekening bank & alamat pengiriman kado fisik',
  },
  {
    key: 'rsvp',
    label: 'RSVP, Ucapan & QR Check-In',
    desc: 'Formulir konfirmasi kehadiran, buku doa & pass QR',
  },
  {
    key: 'closing',
    label: 'Penutup & Footer',
    desc: 'Ucapan terima kasih penutup & tanda tangan mempelai',
  },
];

export const MOTION_SECTION_PRESET_ALTERNATING = {
  hero: 'down',
  couple: 'left',
  events: 'right',
  gallery: 'up',
  stories: 'left',
  gift: 'right',
  rsvp: 'up',
  closing: 'up',
};

const VALID_DIRECTIONS = new Set(['default', 'up', 'down', 'left', 'right', 'none']);

const parseJsonObject = (val) => {
  if (!val) return {};
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }
  return typeof val === 'object' ? val : {};
};

const normalizeDirection = (raw) => {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed || trimmed === 'inherit' || trimmed === 'global') return null;
  return VALID_DIRECTIONS.has(trimmed) ? trimmed : null;
};

const normalizeSectionMap = (rawMap) => {
  if (!rawMap || typeof rawMap !== 'object' || Array.isArray(rawMap)) return {};
  const result = {};
  for (const [k, v] of Object.entries(rawMap)) {
    const dir = normalizeDirection(v);
    if (dir) result[k] = dir;
  }
  return result;
};

const normalizeDurationSeconds = (raw) => {
  if (raw === undefined || raw === null || raw === '') return null;
  const num = Number(raw);
  if (!Number.isFinite(num) || num <= 0) return null;
  return num > 10 ? num / 1000 : num;
};

/**
 * Mengambil konfigurasi animasi Framer Motion terpadu dari content_json (undangan)
 * maupun default_content_json / customTheme (template), termasuk override per seksi.
 */
export const resolveMotionConfig = (invitation) => {
  const defaultContent = parseJsonObject(invitation?.template?.default_content_json);
  const content = parseJsonObject(invitation?.content_json);
  const defaultCustomAnim = defaultContent?.customTheme?.animations || {};
  const contentCustomAnim = content?.customTheme?.animations || {};

  const direction =
    normalizeDirection(content.motionDirection) ||
    normalizeDirection(defaultContent.motionDirection) ||
    normalizeDirection(contentCustomAnim.motionDirection) ||
    normalizeDirection(defaultCustomAnim.motionDirection) ||
    'default';

  const sections = {
    ...normalizeSectionMap(defaultCustomAnim.motionSections),
    ...normalizeSectionMap(defaultContent.motionSections),
    ...normalizeSectionMap(contentCustomAnim.motionSections),
    ...normalizeSectionMap(content.motionSections),
  };

  const durationFromContent = normalizeDurationSeconds(content.motionDuration);
  const durationFromTemplate = normalizeDurationSeconds(defaultContent.motionDuration);
  const durationFromBuilder =
    normalizeDurationSeconds(contentCustomAnim.revealDuration) ||
    normalizeDurationSeconds(defaultCustomAnim.revealDuration);

  const hasCustomDuration = Boolean(
    durationFromContent || durationFromTemplate || durationFromBuilder
  );

  const duration =
    durationFromContent || durationFromTemplate || durationFromBuilder || 0.85;

  const hasExplicitMotion = direction !== 'default' || Object.keys(sections).length > 0;

  return {
    direction,
    sections,
    duration,
    hasCustomDuration,
    hasExplicitMotion,
    ease: [0.22, 1, 0.36, 1],
    distance: 64,
  };
};

/**
 * Mengambil arah animasi efektif untuk satu komponen/seksi:
 * prioritas override `sections[sectionKey]` > global `direction` > `'default'`.
 */
export const resolveSectionDirection = (motionConfig, sectionKey = '') => {
  const sections = motionConfig?.sections || {};
  const globalDir = motionConfig?.direction || 'default';
  if (sectionKey && sections[sectionKey]) {
    return sections[sectionKey];
  }
  return globalDir;
};

/**
 * Deteksi otomatis kunci komponen (`hero`, `couple`, `events`, `gallery`, `stories`, `gift`, `rsvp`, `closing`)
 * untuk tema yang memakai `useScrollMotion`.
 */
export const detectSectionKey = (sectionEl, index = 0, total = 1) => {
  if (!sectionEl) return 'hero';
  const explicit = sectionEl.getAttribute?.('data-motion-section');
  if (explicit) return explicit;

  const id = (sectionEl.id || '').toLowerCase();
  if (id.includes('rsvp') || id.includes('ucapan') || id.includes('wishes')) return 'rsvp';
  if (id.includes('gift') || id.includes('kado') || id.includes('amplop')) return 'gift';
  if (id.includes('stor') || id.includes('kisah')) return 'stories';
  if (id.includes('galer') || id.includes('gallery') || id.includes('moment')) return 'gallery';
  if (id.includes('event') || id.includes('acara') || id.includes('schedule')) return 'events';
  if (id.includes('couple') || id.includes('mempelai')) return 'couple';
  if (id.includes('clos') || id.includes('penutup') || id.includes('footer')) return 'closing';
  if (id.includes('hero') || id.includes('opening') || id.includes('pembuka')) return 'hero';

  const text = (sectionEl.textContent || '').toLowerCase();
  const hasForm = Boolean(sectionEl.querySelector?.('form, textarea'));

  if (
    hasForm ||
    text.includes('kirim ucapan') ||
    text.includes('konfirmasi kehadiran') ||
    text.includes('qr check-in')
  ) {
    return 'rsvp';
  }
  if (
    text.includes('salin rekening') ||
    text.includes('wedding gift') ||
    text.includes('amplop digital') ||
    text.includes('tanda kasih') ||
    text.includes('kirim kado') ||
    text.includes('alamat pengiriman kado')
  ) {
    return 'gift';
  }
  if (
    text.includes('love story') ||
    text.includes('kisah cinta') ||
    text.includes('our stor') ||
    text.includes('awal pertemuan')
  ) {
    return 'stories';
  }
  if (
    text.includes('galeri') ||
    text.includes('gallery') ||
    text.includes('our moments') ||
    text.includes('prewedding')
  ) {
    return 'gallery';
  }
  if (
    text.includes('save the date') ||
    text.includes('akad') ||
    text.includes('resepsi') ||
    text.includes('lihat lokasi') ||
    text.includes('google maps') ||
    text.includes('dress code') ||
    text.includes('seat plan') ||
    text.includes('menuju hari')
  ) {
    return 'events';
  }
  if (
    text.includes('putra ') ||
    text.includes('putri ') ||
    text.includes('the bride') ||
    text.includes('the groom') ||
    text.includes('bismillah') ||
    text.includes('assalamu')
  ) {
    return 'couple';
  }
  if (
    text.includes('sampai jumpa') ||
    text.includes('made with love') ||
    text.includes('wassalam') ||
    text.includes('terima kasih atas') ||
    (total > 2 && index === total - 1)
  ) {
    return 'closing';
  }
  if (index === 0) return 'hero';
  return 'events';
};

/**
 * Memetakan arah konfigurasi global (`up`, `down`, `left`, `right`, `none`, `default`)
 * dan varian bawaan komponen menjadi state `initial` & `animate` Framer Motion.
 */
export const getFramerMotionPreset = ({
  direction = 'default',
  variant = 'fade-up',
  distance = 64,
} = {}) => {
  const normalizedDir = normalizeDirection(direction) || 'default';
  const distanceX = Math.round(distance * 1.2);

  if (normalizedDir === 'up') {
    return {
      initial: { opacity: 0, y: distance },
      animate: { opacity: 1, y: 0 },
    };
  }
  if (normalizedDir === 'down') {
    return {
      initial: { opacity: 0, y: -distance },
      animate: { opacity: 1, y: 0 },
    };
  }
  if (normalizedDir === 'left') {
    return {
      initial: { opacity: 0, x: -distanceX },
      animate: { opacity: 1, x: 0 },
    };
  }
  if (normalizedDir === 'right') {
    return {
      initial: { opacity: 0, x: distanceX },
      animate: { opacity: 1, x: 0 },
    };
  }
  if (normalizedDir === 'none') {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
    };
  }

  switch (variant) {
    case 'fade-down':
      return {
        initial: { opacity: 0, y: -Math.round(distance * 0.82) },
        animate: { opacity: 1, y: 0 },
      };
    case 'fade-left':
      return {
        initial: { opacity: 0, x: distanceX },
        animate: { opacity: 1, x: 0 },
      };
    case 'fade-right':
      return {
        initial: { opacity: 0, x: -distanceX },
        animate: { opacity: 1, x: 0 },
      };
    case 'zoom-in':
      return {
        initial: { opacity: 0, scale: 0.9, y: 18 },
        animate: { opacity: 1, scale: 1, y: 0 },
      };
    case 'zoom-out':
      return {
        initial: { opacity: 0, scale: 1.08 },
        animate: { opacity: 1, scale: 1 },
      };
    case 'blur-in':
      return {
        initial: { opacity: 0, y: 20, filter: 'blur(10px)' },
        animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
      };
    case 'rotate-in':
      return {
        initial: { opacity: 0, y: 28, rotate: -4, scale: 0.96 },
        animate: { opacity: 1, y: 0, rotate: 0, scale: 1 },
      };
    case 'flip-up':
      return {
        initial: { opacity: 0, y: 30, rotateX: 12 },
        animate: { opacity: 1, y: 0, rotateX: 0 },
      };
    case 'fade-up':
    default:
      return {
        initial: { opacity: 0, y: Math.round(distance * 0.82) },
        animate: { opacity: 1, y: 0 },
      };
  }
};

const DEFAULT_MOTION_VALUE = {
  direction: 'default',
  sections: {},
  duration: 0.85,
  hasCustomDuration: false,
  hasExplicitMotion: false,
  ease: [0.22, 1, 0.36, 1],
  distance: 64,
  scrollRootRef: null,
  replayTick: 0,
};

const InvitationMotionContext = createContext(DEFAULT_MOTION_VALUE);
const MotionSectionContext = createContext('');

export const InvitationMotionProvider = ({
  invitation,
  scrollRootRef = null,
  children,
}) => {
  const parentCtx = useContext(InvitationMotionContext);
  const resolvedScrollRootRef = scrollRootRef || parentCtx.scrollRootRef || null;
  const [replayTick, setReplayTick] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handleOpened = () => setReplayTick((k) => k + 1);
    window.addEventListener('invitation:opened', handleOpened);
    return () => window.removeEventListener('invitation:opened', handleOpened);
  }, []);

  const config = useMemo(() => resolveMotionConfig(invitation), [invitation]);

  const value = useMemo(
    () => ({
      ...config,
      scrollRootRef: resolvedScrollRootRef,
      replayTick,
    }),
    [config, resolvedScrollRootRef, replayTick]
  );

  return (
    <MotionConfig reducedMotion={value.hasExplicitMotion ? 'never' : 'user'}>
      <InvitationMotionContext.Provider value={value}>
        {children}
      </InvitationMotionContext.Provider>
    </MotionConfig>
  );
};

export const MotionSection = ({ name, children }) => (
  <MotionSectionContext.Provider value={name || ''}>
    {children}
  </MotionSectionContext.Provider>
);

export const useInvitationMotion = () => useContext(InvitationMotionContext);
export const useMotionSection = () => useContext(MotionSectionContext);
