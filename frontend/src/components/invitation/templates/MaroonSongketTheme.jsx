import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  Clock,
  MapPin,
  Copy,
  Check,
  X,
  Heart,
  Disc,
  Gift,
  MailOpen,
  MessageCircle,
  QrCode,
  Sparkles,
  Play,
  ZoomIn,
  ChevronRight,
} from 'lucide-react';
import { DelleaLogo } from '../../ui/DelleaLogo';
import { GalleryLightbox } from '../GalleryLightbox';
import { InvitationFloatingControls } from '../InvitationFloatingControls';
import { Reveal } from '../Reveal';
import { MotionSection, useInvitationMotion } from '../MotionConfigContext';
import { useInvitationData, formatRsvpDate } from '../useInvitationData';

const MAROON_OPENING_VIDEO = '/videos/maroon-songket-opening.mp4';
const INTRO_SAFETY_MS = 12000;
const INTRO_CROSSFADE_DEFAULT_S = 5.4;

const MS_ASSETS = {
  bgTerasFull: '/images/maroon-songket/02-background-teras-full.png',
  bgOvalArsip: '/images/maroon-songket/03-adegan-oval-arsip.png',
  layerLangit: '/images/maroon-songket/04-komponen-langit.png',
  layerGazebo: '/images/maroon-songket/05-komponen-gazebo.png',
  layerTamanSawah: '/images/maroon-songket/06-komponen-taman-sawah.png',
  layerStrokeArch: '/images/maroon-songket/07-stroke-arch.png',
  layerFrameBunga: '/images/maroon-songket/08-frame-bunga-foreground.png',
  kompositPoster: '/images/maroon-songket/09-komposit-akhir-referensi.png',
  bunga01: '/images/maroon-songket/bunga-01.png',
  bunga02: '/images/maroon-songket/bunga-02.png',
  bunga03: '/images/maroon-songket/bunga-03.png',
  bunga04: '/images/maroon-songket/bunga-04.png',
  bunga05: '/images/maroon-songket/bunga-05.png',
  bunga11: '/images/maroon-songket/bunga-11.png',
  bunga12: '/images/maroon-songket/bunga-12.png',
  bunga13: '/images/maroon-songket/bunga-13.png',
};

const DEFAULT_AR_RUM =
  '“Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.”';

const DEFAULT_MAROON_STORIES = [
  {
    tahun: '',
    judul: 'Awal Perkenalan',
    cerita:
      'Awalnya kami hanya saling tahu sampai sebuah ajakan teman mempertemukan kami dalam satu kesempatan. Saat itu tidak ada rasa istimewa yang disangka. Pertemuan sederhana tersebut justru menjadi awal dari kisah kami.',
  },
  {
    tahun: '',
    judul: 'Pendekatan',
    cerita:
      'Dari obrolan singkat yang awalnya biasa saja, perlahan berubah menjadi perhatian kecil, tawa bersama, dan rasa nyaman untuk saling mengenal lebih dekat bersama keluarga.',
  },
  {
    tahun: '',
    judul: 'Mulai Berkomitmen',
    cerita:
      'Setelah saling mengenal dan memahami satu sama lain, kami memilih untuk melangkah lebih jauh dengan keyakinan dan rasa syukur untuk saling menjaga.',
  },
  {
    tahun: '2026',
    judul: 'Menuju Menjadi Satu',
    cerita:
      'Akhirnya, kami sampai di tahap ini untuk menyempurnakan niat suci bersama. Kami ingin terus berjalan berdampingan, saling mendukung, hingga ikatan pernikahan selamanya.',
  },
];

const DEFAULT_DRESSCODE_SWATCHES = ['#7B4308', '#2E5618', '#9E2222', '#FDE8CD'];

const FONT_DISPLAY = "'Cormorant Infant', 'Cormorant Garamond', Georgia, serif";
const FONT_SCRIPT = "'Pinyon Script', 'Great Vibes', cursive";
const FONT_BODY = "'Aref Ruqaa', 'Cormorant Garamond', Georgia, serif";
const FONT_SANS = "'Plus Jakarta Sans', 'Quicksand', sans-serif";

const parseDateBreakdown = (raw = '') => {
  const str = String(raw || '').trim();
  const commaParts = str.split(',');
  const dayName = commaParts.length > 1 ? commaParts[0].trim() : 'Sabtu';
  const rest = (commaParts.length > 1 ? commaParts.slice(1).join(',') : str).trim();
  const tokens = rest.split(/\s+/).filter(Boolean);

  if (tokens.length >= 3) {
    return {
      dayName,
      dayNum: tokens[0].padStart(2, '0'),
      monthYear: `${tokens[1]} ${tokens[2]}`.toUpperCase(),
    };
  }
  return {
    dayName: 'Minggu',
    dayNum: '15',
    monthYear: 'NOVEMBER 2026',
  };
};

const extractInitial = (name = '') => {
  const cleaned = String(name || '').trim();
  return cleaned ? cleaned.charAt(0).toUpperCase() : 'A';
};

const formatWaConfirmUrl = (phone = '', recipient = '') => {
  const rawDigits = String(phone || '085702544446').replace(/[^0-9]/g, '');
  const normalized = rawDigits.startsWith('0')
    ? `62${rawDigits.slice(1)}`
    : rawDigits || '628570254446';
  const msg = encodeURIComponent(
    `Halo${recipient ? ` ${recipient}` : ''}, saya ingin mengkonfirmasi bahwa telah melakukan transfer tanda kasih.`
  );
  return `https://wa.me/${normalized}?text=${msg}`;
};

const getYoutubeEmbedUrl = (url = '') => {
  if (!url) return null;
  const trimmed = String(url).trim();
  const shortsMatch = trimmed.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]+)/i);
  if (shortsMatch) return `https://www.youtube.com/embed/${shortsMatch[1]}?rel=0`;
  const watchMatch = trimmed.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/i);
  if (watchMatch) return `https://www.youtube.com/embed/${watchMatch[1]}?rel=0`;
  if (trimmed.includes('youtube.com/embed/')) return trimmed;
  return null;
};

/* =====================================================================
   MULTI-LAYER PARALLAX HOOK (Supports window & Template Builder scrollRootRef)
   ===================================================================== */
const useLayerParallax = (containerRef, enabled = true, scrollRootRef = null) => {
  useEffect(() => {
    const root = containerRef?.current;
    if (!enabled || !root || typeof window === 'undefined') return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const layers = Array.from(root.querySelectorAll('[data-ms-parallax]'));
    if (!layers.length) return undefined;

    const scrollTarget = scrollRootRef?.current;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const vh = scrollTarget?.clientHeight || window.innerHeight || 800;
      const rootRectTop = scrollTarget ? scrollTarget.getBoundingClientRect().top : 0;

      layers.forEach((el) => {
        const speed = parseFloat(el.getAttribute('data-ms-parallax') || '0');
        if (!Number.isFinite(speed) || speed === 0) return;
        const parent = el.parentElement;
        if (!parent) return;
        const rect = parent.getBoundingClientRect();
        const relativeTop = rect.top - rootRectTop;
        if (relativeTop + rect.height < -140 || relativeTop > vh + 140) return;
        const centerOffset = relativeTop + rect.height / 2 - vh / 2;
        const shift = Math.max(-72, Math.min(72, centerOffset * speed));
        el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
      });
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    scrollTarget?.addEventListener('scroll', schedule, { passive: true });

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      scrollTarget?.removeEventListener('scroll', schedule);
      if (rafId) cancelAnimationFrame(rafId);
      layers.forEach((el) => {
        el.style.transform = '';
      });
    };
  }, [containerRef, enabled, scrollRootRef]);
};

/* =====================================================================
   LIVING FAUNA & BOTANICAL MICRO-ANIMATIONS (Birds, 3D Butterflies, Flora)
   ===================================================================== */

const BIRD_CONFIGS = [
  { top: '6%', left: '8%', size: 17, flap: '0.62s', driftDur: '18s', delay: '0s', opacity: 0.44 },
  { top: '12%', left: '16%', size: 14, flap: '0.56s', driftDur: '21s', delay: '-4s', opacity: 0.38 },
  { top: '9%', left: '24%', size: 12, flap: '0.72s', driftDur: '19s', delay: '-8s', opacity: 0.34 },
  { top: '15%', left: '52%', size: 15, flap: '0.64s', driftDur: '23s', delay: '-6s', opacity: 0.4 },
  { top: '7%', left: '64%', size: 13, flap: '0.58s', driftDur: '20s', delay: '-11s', opacity: 0.36 },
  { top: '14%', left: '76%', size: 11, flap: '0.76s', driftDur: '24s', delay: '-2s', opacity: 0.32 },
];

const FlyingBirdsFlock = ({ className = 'top-[9%]' }) => (
  <div
    data-ms-birds="true"
    aria-hidden="true"
    className={`pointer-events-none select-none absolute inset-x-0 h-28 z-20 overflow-hidden ${className}`}
  >
    {BIRD_CONFIGS.map((b, idx) => (
      <div
        key={idx}
        className="absolute ms-bird-glide"
        style={{
          top: b.top,
          left: b.left,
          width: `${b.size}px`,
          height: `${b.size * 0.62}px`,
          opacity: b.opacity,
          animationDuration: b.driftDur,
          animationDelay: b.delay,
        }}
      >
        <svg viewBox="0 0 36 20" fill="none" className="w-full h-full overflow-visible">
          <g
            className="ms-bird-wing-l"
            style={{ transformOrigin: '18px 13px', animationDuration: b.flap }}
          >
            <path
              d="M18 13 C13 5 6 4 2 8 C7 7 13 9 18 13 Z"
              fill="#4A1A1F"
            />
          </g>
          <g
            className="ms-bird-wing-r"
            style={{ transformOrigin: '18px 13px', animationDuration: b.flap }}
          >
            <path
              d="M18 13 C23 5 30 4 34 8 C29 7 23 9 18 13 Z"
              fill="#4A1A1F"
            />
          </g>
          <ellipse cx="18" cy="13.5" rx="2.1" ry="1.1" fill="#3B0B11" />
        </svg>
      </div>
    ))}
  </div>
);

const SmallButterfly = ({
  className = '',
  size = 18,
  wingColor = '#5E72BE',
  rimColor = '#D4AF6A',
  flapDur = '0.28s',
  flightVariant = 'a',
  delay = '0s',
}) => (
  <div
    data-ms-butterfly="true"
    aria-hidden="true"
    className={`pointer-events-none select-none ${
      flightVariant === 'b'
        ? 'ms-butterfly-flight-b'
        : flightVariant === 'c'
          ? 'ms-butterfly-flight-c'
          : 'ms-butterfly-flight-a'
    } ${className}`}
    style={{
      width: `${size}px`,
      height: `${size}px`,
      animationDelay: delay,
      perspective: '220px',
    }}
  >
    <svg viewBox="0 0 44 40" fill="none" className="w-full h-full overflow-visible drop-shadow-xs">
      {/* Left wing (fore + hind) with 3D Y-axis flutter */}
      <g
        className="ms-wing-l"
        style={{ transformOrigin: '22px 20px', animationDuration: flapDur }}
      >
        <path
          d="M21.5 19 C14 5 2 3 3 15 C4 22 13 24 21.5 21 Z"
          fill={wingColor}
          opacity="0.92"
        />
        <path
          d="M21.5 22 C13 23 7 32 13 37 C18 39 21 31 21.5 24 Z"
          fill={rimColor}
          opacity="0.86"
        />
        <circle cx="10" cy="14" r="2" fill="#FDF5EC" opacity="0.65" />
      </g>
      {/* Right wing (fore + hind) */}
      <g
        className="ms-wing-r"
        style={{ transformOrigin: '22px 20px', animationDuration: flapDur }}
      >
        <path
          d="M22.5 19 C30 5 42 3 41 15 C40 22 31 24 22.5 21 Z"
          fill={wingColor}
          opacity="0.92"
        />
        <path
          d="M22.5 22 C31 23 37 32 31 37 C26 39 23 31 22.5 24 Z"
          fill={rimColor}
          opacity="0.86"
        />
        <circle cx="34" cy="14" r="2" fill="#FDF5EC" opacity="0.65" />
      </g>
      {/* Slender thorax & antennae */}
      <ellipse cx="22" cy="21" rx="1.2" ry="6.2" fill="#3B0B11" />
      <path d="M21.6 15 C20 11 18.5 9.5 17 9" stroke="#3B0B11" strokeWidth="0.8" />
      <path d="M22.4 15 C24 11 25.5 9.5 27 9" stroke="#3B0B11" strokeWidth="0.8" />
    </svg>
  </div>
);

const FlutteringButterflyCluster = ({ compact = false }) => (
  <>
    <SmallButterfly
      size={compact ? 17 : 22}
      wingColor="#5267B5"
      rimColor="#D4AF6A"
      flapDur="0.26s"
      flightVariant="a"
      className="absolute bottom-[19%] right-[12%] z-30 opacity-90"
    />
    <SmallButterfly
      size={compact ? 14 : 18}
      wingColor="#8B4B75"
      rimColor="#FDE8CD"
      flapDur="0.31s"
      flightVariant="b"
      delay="-1.4s"
      className="absolute bottom-[27%] left-[13%] z-30 opacity-85"
    />
    <SmallButterfly
      size={compact ? 13 : 16}
      wingColor="#6D4B8E"
      rimColor="#D4AF6A"
      flapDur="0.24s"
      flightVariant="c"
      delay="-2.8s"
      className="absolute top-[25%] right-[16%] z-30 opacity-80"
    />
    {!compact && (
      <SmallButterfly
        size={15}
        wingColor="#5267B5"
        rimColor="#F3D9B1"
        flapDur="0.34s"
        flightVariant="a"
        delay="-3.5s"
        className="absolute bottom-[36%] right-[22%] z-30 opacity-75"
      />
    )}
  </>
);

const SwayingFloralAsset = ({
  src,
  className = '',
  side = 'left',
  flipX = false,
  rotate = 0,
  delay = 0,
}) => (
  <motion.img
    src={src}
    alt=""
    aria-hidden="true"
    initial={{
      opacity: 0,
      rotate: side === 'left' ? rotate - 12 : rotate + 12,
      scale: 0.92,
      scaleX: flipX ? -1 : 1,
    }}
    whileInView={{
      opacity: 1,
      rotate,
      scale: 1,
      scaleX: flipX ? -1 : 1,
    }}
    viewport={{ once: false, amount: 0.05 }}
    transition={{ duration: 0.95, delay, ease: [0.22, 1, 0.36, 1] }}
    className={`pointer-events-none select-none object-contain ${
      side === 'left'
        ? 'ms-sway-corner-l'
        : side === 'bottom'
          ? 'ms-sway-bush'
          : 'ms-sway-corner-r'
    } ${className}`}
  />
);

const SongketDivider = ({ light = false, showRose = false }) => (
  <div className="flex items-center justify-center gap-3 my-3">
    <span
      className={`h-px w-16 ${
        light
          ? 'bg-gradient-to-r from-transparent to-[#D4AF6A]/85'
          : 'bg-gradient-to-r from-transparent to-[#550000]/70'
      }`}
    />
    {showRose ? (
      <img
        src={MS_ASSETS.bunga03}
        alt=""
        aria-hidden="true"
        className="w-7 h-7 object-contain drop-shadow-xs"
      />
    ) : (
      <span
        className={`w-2.5 h-2.5 rotate-45 border ${
          light
            ? 'bg-[#D4AF6A]/45 border-[#D4AF6A]'
            : 'bg-[#550000] border-[#D4AF6A]'
        }`}
      />
    )}
    <span
      className={`h-px w-16 ${
        light
          ? 'bg-gradient-to-l from-transparent to-[#D4AF6A]/85'
          : 'bg-gradient-to-l from-transparent to-[#550000]/70'
      }`}
    />
  </div>
);

const EmvChipSvg = ({ className = 'w-10 h-8' }) => (
  <svg viewBox="0 0 48 36" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="ms-chip-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F8E2A6" />
        <stop offset="50%" stopColor="#D4AF6A" />
        <stop offset="100%" stopColor="#9E742E" />
      </linearGradient>
    </defs>
    <rect
      x="1"
      y="1"
      width="46"
      height="34"
      rx="6"
      fill="url(#ms-chip-grad)"
      stroke="#FDF2D0"
      strokeWidth="1.2"
    />
    <path
      d="M1 12 H17 V24 H1 M47 12 H31 V24 H47 M17 1 V35 M31 1 V35 M17 18 H31"
      stroke="#6C4E1B"
      strokeWidth="1.1"
      opacity="0.65"
    />
  </svg>
);

const AtmSatinWavesSvg = () => (
  <svg
    viewBox="0 0 400 190"
    fill="none"
    preserveAspectRatio="none"
    aria-hidden="true"
    className="pointer-events-none select-none absolute inset-0 w-full h-full opacity-30"
  >
    <path
      d="M-20 140 C90 60 210 180 420 55 L420 200 L-20 200 Z"
      fill="rgba(255,255,255,0.12)"
    />
    <path
      d="M-20 110 C110 175 235 45 420 120"
      stroke="rgba(253,232,205,0.28)"
      strokeWidth="1.4"
    />
    <path
      d="M-20 155 C120 85 260 185 420 95"
      stroke="rgba(212,175,106,0.25)"
      strokeWidth="1.2"
    />
  </svg>
);

/* =====================================================================
   MAIN THEME COMPONENT: MaroonSongketTheme ("Maharani Songket")
   ===================================================================== */
export const MaroonSongketTheme = (props) => {
  const { invitation, guest, isModalView = false, defaultOpened = false } = props;
  const d = useInvitationData(props);
  const { scrollRootRef } = useInvitationMotion();

  const parallaxRootRef = useRef(null);
  const introVideoRef = useRef(null);
  const introDoneRef = useRef(false);
  const timersRef = useRef([]);

  const [rsvpPage, setRsvpPage] = useState(1);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);

  // Opening transition states (Opening Video + Parallax Hero Reveal)
  const [isOpeningTransition, setIsOpeningTransition] = useState(false);
  const [isIntroPlaying, setIsIntroPlaying] = useState(false);
  const [isCoverDismissed, setIsCoverDismissed] = useState(Boolean(defaultOpened));
  const [coverExited, setCoverExited] = useState(Boolean(defaultOpened));
  const [isHeroRevealed, setIsHeroRevealed] = useState(Boolean(defaultOpened));
  const [videoFailed, setVideoFailed] = useState(false);

  const introSrc = useMemo(() => {
    if (props?.introVideoUrl !== undefined) return props.introVideoUrl;
    if (d.introVideoUrl === 'none') return '';
    return d.introVideoUrl || MAROON_OPENING_VIDEO;
  }, [props?.introVideoUrl, d.introVideoUrl]);

  useEffect(() => {
    if (defaultOpened) {
      introDoneRef.current = true;
      setIsOpeningTransition(false);
      setIsIntroPlaying(false);
      setIsCoverDismissed(true);
      setCoverExited(true);
      setIsHeroRevealed(true);
    } else if (!d.isOpened) {
      introDoneRef.current = false;
      setIsOpeningTransition(false);
      setIsIntroPlaying(false);
      setIsCoverDismissed(false);
      setCoverExited(false);
      setIsHeroRevealed(false);
    }
  }, [defaultOpened, d.isOpened]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => timers.forEach(clearTimeout);
  }, []);

  const scheduleTimer = (fn, ms) => {
    const id = setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  };

  useLayerParallax(parallaxRootRef, Boolean(d.isOpened || defaultOpened), scrollRootRef);

  const finishIntro = () => {
    if (introDoneRef.current) return;
    introDoneRef.current = true;
    setIsHeroRevealed(true);
    setIsCoverDismissed(true);
    scheduleTimer(() => {
      setIsIntroPlaying(false);
      setCoverExited(true);
    }, 1350);
  };

  const runCoverFallback = () => {
    scheduleTimer(() => {
      setIsHeroRevealed(true);
      setIsCoverDismissed(true);
    }, 220);
    scheduleTimer(() => {
      introDoneRef.current = true;
      setCoverExited(true);
    }, 1500);
  };

  const handleStartOpen = () => {
    if (isOpeningTransition) return;
    setIsOpeningTransition(true);
    d.openInvitation();

    const video = introVideoRef.current;
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const canUseVideo = Boolean(introSrc) && !videoFailed && !reduceMotion && video;

    if (!canUseVideo) {
      runCoverFallback();
      return;
    }

    try {
      video.currentTime = 0;
    } catch {
      // Abaikan jika browser belum mengizinkan seek sebelum playback
    }

    setIsIntroPlaying(true);
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setVideoFailed(true);
        setIsIntroPlaying(false);
        runCoverFallback();
      });
    }

    scheduleTimer(finishIntro, INTRO_SAFETY_MS);
  };

  const handleIntroTimeUpdate = (e) => {
    const v = e.currentTarget;
    if (!isIntroPlaying || !v.duration || Number.isNaN(v.duration)) return;
    const crossfadeAt =
      introSrc === MAROON_OPENING_VIDEO
        ? Math.min(INTRO_CROSSFADE_DEFAULT_S, Math.max(1.2, v.duration - 0.8))
        : Math.max(0.5, v.duration - 0.85);
    if (v.currentTime >= crossfadeAt) {
      finishIntro();
    }
  };

  const akadDate = useMemo(() => parseDateBreakdown(d.akad?.tanggal), [d.akad?.tanggal]);
  const resepsiDate = useMemo(
    () => parseDateBreakdown(d.resepsi?.tanggal || d.akad?.tanggal),
    [d.resepsi?.tanggal, d.akad?.tanggal]
  );

  const groomInitial = extractInitial(d.groomShort);
  const brideInitial = extractInitial(d.brideShort);

  const quoteBody = d.kutipanPembuka?.trim() ? d.kutipanPembuka : DEFAULT_AR_RUM;
  const quoteSource = d.ayatQuote || 'Q.S Ar-Rum : 21';

  const rawArRumPhoto = String(d.photoArRum || '').trim();
  const hideArRumPhoto = rawArRumPhoto.toLowerCase() === 'none';
  const arRumPhotoSrc = hideArRumPhoto ? '' : rawArRumPhoto || d.photoCover;

  const storiesToRender = useMemo(() => {
    if (d.showLoveStory === false) return [];
    const raw =
      invitation?.content_json?.kisah ??
      invitation?.template?.default_content_json?.kisah;
    if (Array.isArray(raw) && raw.length > 0) return raw;
    if (
      Array.isArray(invitation?.content_json?.kisah) &&
      invitation.content_json.kisah.length === 0
    ) {
      return [];
    }
    return DEFAULT_MAROON_STORIES;
  }, [
    d.showLoveStory,
    invitation?.content_json?.kisah,
    invitation?.template?.default_content_json?.kisah,
  ]);

  const featuredGalleryCount = (d.gallery || []).length >= 6 ? 3 : 2;
  const featuredGallery = useMemo(
    () => (d.gallery || []).slice(0, featuredGalleryCount),
    [d.gallery, featuredGalleryCount]
  );
  const gridGallery = useMemo(
    () => (d.gallery || []).slice(featuredGalleryCount, featuredGalleryCount + 6),
    [d.gallery, featuredGalleryCount]
  );

  const swatches = useMemo(() => {
    const cols = d.dresscodeColors;
    if (
      !Array.isArray(cols) ||
      cols.length === 0 ||
      (cols.length === 3 && cols[0] === '#fdf9f6' && cols[1] === '#a96d79')
    ) {
      return DEFAULT_DRESSCODE_SWATCHES;
    }
    return cols;
  }, [d.dresscodeColors]);

  const closingCollagePhotos = useMemo(() => {
    const imgs = [d.photoCover, ...(d.gallery || [])].filter(Boolean);
    const unique = Array.from(new Set(imgs));
    return unique.slice(0, 3);
  }, [d.photoCover, d.gallery]);

  const youtubeEmbed = useMemo(() => getYoutubeEmbedUrl(d.preweddingVideoUrl), [d.preweddingVideoUrl]);
  const activeBgVideoUrl =
    d.backgroundVideoUrl && d.backgroundVideoUrl !== 'none' ? d.backgroundVideoUrl : '';

  const rsvpsPerPage = 6;
  const totalRsvpPages = Math.max(1, Math.ceil((d.rsvp.list?.length || 0) / rsvpsPerPage));
  const paginatedRsvps = (d.rsvp.list || []).slice(
    (rsvpPage - 1) * rsvpsPerPage,
    rsvpPage * rsvpsPerPage
  );

  const rawCustomFooter = String(invitation?.content_json?.footerText || '').trim();
  const brandIdentity =
    rawCustomFooter && rawCustomFooter.toUpperCase() !== 'SAMSKARA'
      ? rawCustomFooter
      : 'SAMSKARA X STORY TAMUVA';

  const handleRsvpSubmit = (e) => {
    setRsvpPage(1);
    d.rsvp.send(e);
  };

  const showCoverLayer = !coverExited && (!d.isOpened || isOpeningTransition);

  return (
    <div
      ref={parallaxRootRef}
      className="relative min-h-screen w-full bg-[#FBF3F0] text-[#333333] overflow-x-hidden selection:bg-[#550000]/20 selection:text-[#550000]"
      style={{ fontFamily: FONT_BODY }}
      translate="no"
    >
      <style>{`
        @keyframes ms-sway-corner-l {
          0%, 100% { transform: rotate(-1.8deg) translate3d(0, 0, 0); }
          50% { transform: rotate(2.6deg) translate3d(3px, -2px, 0); }
        }
        @keyframes ms-sway-corner-r {
          0%, 100% { transform: rotate(1.8deg) translate3d(0, 0, 0); }
          50% { transform: rotate(-2.6deg) translate3d(-3px, -2px, 0); }
        }
        @keyframes ms-sway-bush {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(0, -4px, 0) scale(1.015); }
        }
        @keyframes ms-bird-glide {
          0% { transform: translate3d(-16px, 4px, 0) scale(0.95); }
          50% { transform: translate3d(26px, -10px, 0) scale(1.04); }
          100% { transform: translate3d(-16px, 4px, 0) scale(0.95); }
        }
        @keyframes ms-bird-flap-l {
          0%, 100% { transform: rotate(-20deg) scaleY(0.9); }
          50% { transform: rotate(18deg) scaleY(0.45); }
        }
        @keyframes ms-bird-flap-r {
          0%, 100% { transform: rotate(20deg) scaleY(0.9); }
          50% { transform: rotate(-18deg) scaleY(0.45); }
        }
        @keyframes ms-wing-flap-l {
          0%, 100% { transform: rotateY(8deg) rotateZ(-4deg); }
          50% { transform: rotateY(64deg) rotateZ(4deg); }
        }
        @keyframes ms-wing-flap-r {
          0%, 100% { transform: rotateY(-8deg) rotateZ(4deg); }
          50% { transform: rotateY(-64deg) rotateZ(-4deg); }
        }
        @keyframes ms-butterfly-flight-a {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(-6deg); }
          33% { transform: translate3d(14px, -16px, 0) rotate(10deg); }
          66% { transform: translate3d(-8px, -22px, 0) rotate(-12deg); }
        }
        @keyframes ms-butterfly-flight-b {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(8deg); }
          50% { transform: translate3d(-16px, -18px, 0) rotate(-14deg); }
        }
        @keyframes ms-butterfly-flight-c {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(-4deg); }
          45% { transform: translate3d(12px, 10px, 0) rotate(12deg); }
          75% { transform: translate3d(4px, -14px, 0) rotate(-8deg); }
        }
        @keyframes ms-wheel-scroll {
          0% { transform: translateY(0); opacity: 1; }
          80% { transform: translateY(9px); opacity: 0; }
          100% { transform: translateY(0); opacity: 0; }
        }
        .ms-sway-corner-l { transform-origin: top left; animation: ms-sway-corner-l 6.8s ease-in-out infinite; }
        .ms-sway-corner-r { transform-origin: top right; animation: ms-sway-corner-r 7.2s ease-in-out infinite; }
        .ms-sway-bush { transform-origin: bottom center; animation: ms-sway-bush 7.8s ease-in-out infinite; }
        .ms-bird-glide { animation: ms-bird-glide linear infinite; }
        .ms-bird-wing-l { animation: ms-bird-flap-l ease-in-out infinite; }
        .ms-bird-wing-r { animation: ms-bird-flap-r ease-in-out infinite; }
        .ms-wing-l { animation: ms-wing-flap-l ease-in-out infinite; }
        .ms-wing-r { animation: ms-wing-flap-r ease-in-out infinite; }
        .ms-butterfly-flight-a { animation: ms-butterfly-flight-a 5.4s ease-in-out infinite; }
        .ms-butterfly-flight-b { animation: ms-butterfly-flight-b 6.2s ease-in-out infinite; }
        .ms-butterfly-flight-c { animation: ms-butterfly-flight-c 5.8s ease-in-out infinite; }
        .ms-wheel-dot { animation: ms-wheel-scroll 1.8s ease-in-out infinite; }
        .ms-songket-tile {
          background-image:
            radial-gradient(circle at 50% 50%, rgba(212, 175, 106, 0.14) 1.5px, transparent 1.6px),
            linear-gradient(45deg, rgba(212, 175, 106, 0.05) 25%, transparent 25%),
            linear-gradient(-45deg, rgba(212, 175, 106, 0.05) 25%, transparent 25%);
          background-size: 28px 28px;
        }
        .ms-blush-paper {
          background: linear-gradient(180deg, #FBF3F0 0%, #F5E6E3 55%, #F9EFEA 100%);
        }
        @media (prefers-reduced-motion: reduce) {
          .ms-sway-corner-l, .ms-sway-corner-r, .ms-sway-bush,
          .ms-bird-glide, .ms-bird-wing-l, .ms-bird-wing-r,
          .ms-wing-l, .ms-wing-r, .ms-butterfly-flight-a,
          .ms-butterfly-flight-b, .ms-butterfly-flight-c, .ms-wheel-dot {
            animation: none !important;
          }
        }
      `}</style>

      {/* =====================================================================
          DESKTOP LEFT SHOWCASE PANEL (calc(100vw - 450px))
         ===================================================================== */}
      {!isModalView && (
        <aside
          aria-label="Desktop Couple Showcase"
          className="fixed inset-y-0 left-0 right-[450px] hidden lg:flex flex-col items-center justify-center overflow-hidden z-10 ms-blush-paper border-r border-[#550000]/15 select-none"
        >
          {/* Real Architectural Gazebo & Rice Terrace Stage */}
          <img
            src={MS_ASSETS.bgTerasFull}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-90"
          />
          <img
            src={MS_ASSETS.layerFrameBunga}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-95 scale-[1.03] ms-sway-bush"
          />

          {/* Living Sky Birds & Fluttering Butterflies */}
          <FlyingBirdsFlock className="top-[10%]" />
          <FlutteringButterflyCluster />

          {/* Corner Botanical Accents */}
          <SwayingFloralAsset
            src={MS_ASSETS.bunga04}
            side="left"
            className="absolute -top-3 left-6 w-36 h-48 opacity-90"
          />
          <SwayingFloralAsset
            src={MS_ASSETS.bunga12}
            side="right"
            className="absolute -top-2 right-6 w-40 h-44 opacity-90"
          />
          <SwayingFloralAsset
            src={MS_ASSETS.bunga01}
            side="bottom"
            className="absolute -bottom-4 left-12 w-56 opacity-90"
          />
          <SwayingFloralAsset
            src={MS_ASSETS.bunga01}
            side="bottom"
            flipX
            className="absolute -bottom-4 right-12 w-56 opacity-90"
          />

          {/* Clean Centered Editorial Lockup matching reference showcase */}
          <div className="relative z-20 flex flex-col items-center text-center px-10 max-w-[680px]">
            <div
              className="px-10 py-8 rounded-full"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(251,243,240,0.82) 0%, rgba(251,243,240,0.48) 58%, transparent 82%)',
              }}
            >
              <p
                className="text-[36px] text-[#333333] leading-[1.25]"
                style={{ fontFamily: FONT_SCRIPT }}
              >
                {d.coverSubtitle || 'The Wedding Of'}
              </p>

              <h2
                className="text-[46px] xl:text-[58px] font-semibold uppercase tracking-[0.06em] text-[#550000] leading-[1.08] mt-1 drop-shadow-[0_2px_10px_rgba(255,255,255,0.8)]"
                style={{ fontFamily: FONT_DISPLAY }}
              >
                {d.showSecondPerson !== false ? `${d.groomShort} & ${d.brideShort}` : d.groomShort}
              </h2>

              <SongketDivider showRose />

              <p
                className="text-xs uppercase tracking-[0.26em] text-[#550000]/90 font-semibold"
                style={{ fontFamily: FONT_SANS }}
              >
                {d.akad?.tanggal}
              </p>

              <div className="mt-5 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FBF3F0]/85 border border-[#550000]/25 text-[10px] uppercase tracking-[0.2em] text-[#550000] shadow-xs whitespace-nowrap">
                <span>{brandIdentity} • Heritage Maroon Edition</span>
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* =====================================================================
          RIGHT / MOBILE SCROLLABLE INVITATION COLUMN (450px Desktop)
         ===================================================================== */}
      <main
        className={`relative w-full ${
          isModalView ? 'max-w-[450px] mx-auto' : 'lg:ml-auto lg:w-[450px]'
        } min-h-screen ms-blush-paper overflow-hidden shadow-[0_0_65px_rgba(85,0,0,0.28)]`}
      >
        {/* ===================================================================
            OPENING COVER & OPENING VIDEO OVERLAY (#sec-cover)
           =================================================================== */}
        {showCoverLayer && (
          <section
            aria-label="Sampul Undangan"
            className={`fixed inset-y-0 ${
              isModalView
                ? 'left-1/2 -translate-x-1/2 w-full max-w-[450px]'
                : 'left-0 right-0 lg:left-auto lg:right-0 lg:w-[450px]'
            } z-50 flex flex-col items-center justify-center text-center px-5 py-8 ms-blush-paper overflow-hidden transition-all duration-[1350ms] ease-[cubic-bezier(0.22,1,0.36,1)] select-none ${
              isCoverDismissed
                ? 'opacity-0 scale-[1.06] pointer-events-none'
                : 'opacity-100 scale-100'
            }`}
          >
            {/* Opening Video Layer (Preloaded beneath cover cards, active when Buka Undangan is clicked) */}
            {introSrc && !videoFailed && (
              <video
                ref={introVideoRef}
                src={introSrc}
                poster={MS_ASSETS.kompositPoster}
                muted
                playsInline
                preload="auto"
                onTimeUpdate={handleIntroTimeUpdate}
                onEnded={finishIntro}
                onError={() => {
                  setVideoFailed(true);
                  if (isOpeningTransition) {
                    setIsIntroPlaying(false);
                    runCoverFallback();
                  }
                }}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
                  isIntroPlaying ? 'z-40 opacity-100' : 'z-0 opacity-0 pointer-events-none'
                }`}
              />
            )}

            {/* Skip Intro Video Pill while video is playing */}
            {isIntroPlaying && !isCoverDismissed && (
              <button
                type="button"
                onClick={finishIntro}
                className="absolute top-5 right-4 z-50 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#550000]/75 hover:bg-[#550000] text-white border border-[#D4AF6A]/60 text-[11px] font-semibold backdrop-blur-xs shadow-md cursor-pointer transition"
              >
                <span>Lewati</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Real Cover Scenic Backdrop + 4-Sided Floral Frame + Moving Birds & Butterflies */}
            <div
              className={`absolute inset-0 z-10 pointer-events-none transition-opacity duration-500 ${
                isIntroPlaying ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <img
                src={MS_ASSETS.bgTerasFull}
                alt=""
                aria-hidden="true"
                className="w-full h-full object-cover object-center opacity-92"
              />
              <img
                src={MS_ASSETS.layerFrameBunga}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover object-center scale-[1.03] ms-sway-bush"
              />
              <SwayingFloralAsset
                src={MS_ASSETS.bunga04}
                side="left"
                className="absolute -top-2 -left-4 w-32 opacity-90"
              />
              <SwayingFloralAsset
                src={MS_ASSETS.bunga12}
                side="right"
                className="absolute -top-2 -right-4 w-32 opacity-90"
              />
              <SwayingFloralAsset
                src={MS_ASSETS.bunga01}
                side="bottom"
                className="absolute -bottom-3 -left-6 w-48 opacity-95"
              />
              <SwayingFloralAsset
                src={MS_ASSETS.bunga01}
                side="bottom"
                flipX
                className="absolute -bottom-3 -right-6 w-48 opacity-95"
              />
              <FlyingBirdsFlock className="top-[8%]" />
              <FlutteringButterflyCluster compact />
            </div>

            {/* Cover Foreground Stack */}
            <div
              className={`relative z-20 flex flex-col items-center max-w-[330px] w-full transition-all duration-500 ${
                isOpeningTransition ? 'opacity-0 scale-95 translate-y-2' : 'opacity-100 scale-100'
              }`}
            >
              <div
                className="px-6 py-4 rounded-[48px] flex flex-col items-center w-full"
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(251,243,240,0.88) 0%, rgba(251,243,240,0.68) 65%, transparent 100%)',
                }}
              >
                <p
                  className="text-[30px] text-[#333333] leading-[1.3]"
                  style={{ fontFamily: FONT_SCRIPT }}
                >
                  {d.coverSubtitle || 'The Wedding Of'}
                </p>

                {/* Central Stadium Pill Portrait with Gold + Maroon Double Border & Peony Sprigs */}
                <div className="relative my-3">
                  <SwayingFloralAsset
                    src={MS_ASSETS.bunga03}
                    side="right"
                    delay={0.15}
                    className="absolute -top-4 -right-6 w-16 h-16 z-30 opacity-95"
                  />
                  <SwayingFloralAsset
                    src={MS_ASSETS.bunga11}
                    side="left"
                    delay={0.25}
                    className="absolute -bottom-3 -left-6 w-16 h-16 z-30 opacity-95"
                  />
                  <div className="p-1 rounded-[132px] border border-[#D4AF6A] bg-white/75 shadow-[0_0_28px_rgba(85,0,0,0.18)] relative z-20">
                    <div className="w-[196px] h-[272px] rounded-[125px] overflow-hidden border-[4px] border-[#820000]">
                      <img
                        src={d.photoCover}
                        alt={d.displayTitle}
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  </div>
                </div>

                <h1
                  className="text-[34px] font-semibold uppercase tracking-[0.04em] text-[#550000] leading-none mb-3.5 drop-shadow-[0_1px_6px_rgba(255,255,255,0.85)]"
                  style={{ fontFamily: FONT_DISPLAY }}
                >
                  {d.showSecondPerson !== false
                    ? `${d.groomShort} & ${d.brideShort}`
                    : d.groomShort}
                </h1>

                <div className="space-y-1 text-[#333333]">
                  <p className="text-[15px] leading-[1.4]">
                    Kepada Yth.
                    <br />
                    Bapak/Ibu/Saudara/i
                  </p>
                  <p className="text-[20px] font-bold leading-[1.2] py-1 text-[#333333]">
                    {d.guestName}
                  </p>
                  {d.isVip && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-widest bg-[#550000]/10 border border-[#550000]/30 text-[#550000]">
                      <Sparkles className="w-2.5 h-2.5" /> {d.guestCategory}
                    </span>
                  )}
                  <p className="text-[11px] italic text-[#333333]/85 pt-0.5">{d.coverFootnote}</p>
                </div>

                <button
                  type="button"
                  onClick={handleStartOpen}
                  className="mt-4 inline-flex items-center justify-center gap-2 px-7 py-2.5 rounded-[20px] text-[15px] text-white border border-[#D4AF6A]/65 shadow-[0_10px_24px_rgba(85,0,0,0.34)] transition-transform duration-300 hover:scale-95 active:scale-90 cursor-pointer"
                  style={{
                    backgroundImage: 'linear-gradient(75deg, #820000 0%, #550000 100%)',
                    fontFamily: FONT_BODY,
                  }}
                >
                  <MailOpen className="w-4 h-4" />
                  <span>Buka Undangan</span>
                </button>
              </div>
            </div>
          </section>
        )}

        {/* ===================================================================
            MAIN INVITATION BODY
           =================================================================== */}
        <div className="relative z-10 w-full">
          {/* -----------------------------------------------------------------
              SECTION 1: HERO MULTI-LAYER PARALLAX SONGKET GAZEBO (#slideAwal)
             ----------------------------------------------------------------- */}
          <MotionSection name="hero">
            <section className="relative min-h-screen flex flex-col items-center justify-center px-6 py-14 ms-blush-paper overflow-hidden">
              {activeBgVideoUrl && (
                <video
                  src={activeBgVideoUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none z-0"
                />
              )}

              {/* Layer 1: Sky, Clouds & Songket Diamond Motifs */}
              <motion.div
                initial={{ opacity: 0, y: -16 }}
                animate={isHeroRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: -16 }}
                transition={{ duration: 1.45, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-0 z-[1]"
              >
                <img
                  src={MS_ASSETS.layerLangit}
                  alt=""
                  aria-hidden="true"
                  data-ms-parallax="-0.06"
                  className="w-full h-full object-cover object-center scale-[1.06]"
                />
              </motion.div>

              {/* Flying Small Birds across Gazebo Sky */}
              <FlyingBirdsFlock className="top-[9%] z-[15]" />

              {/* Layer 2: Heritage Gazebo & Side Maroon Foliage */}
              <motion.div
                initial={{ opacity: 0, scale: 1.05 }}
                animate={isHeroRevealed ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.05 }}
                transition={{ duration: 1.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-0 z-[2]"
              >
                <img
                  src={MS_ASSETS.layerGazebo}
                  alt=""
                  aria-hidden="true"
                  data-ms-parallax="-0.14"
                  className="w-full h-full object-cover object-center scale-[1.04]"
                />
              </motion.div>

              {/* Layer 3: Terraced Garden & Lower Botanical Bed */}
              <motion.div
                initial={{ opacity: 0, y: 22 }}
                animate={isHeroRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
                transition={{ duration: 1.45, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-0 z-[3]"
              >
                <img
                  src={MS_ASSETS.layerTamanSawah}
                  alt=""
                  aria-hidden="true"
                  data-ms-parallax="-0.22"
                  className="w-full h-full object-cover object-center scale-[1.05]"
                />
              </motion.div>

              {/* Layer 4: Signature Maroon Pill Arch Stroke */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={isHeroRevealed ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 1.35, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-0 z-[4]"
              >
                <img
                  src={MS_ASSETS.layerStrokeArch}
                  alt=""
                  aria-hidden="true"
                  data-ms-parallax="-0.16"
                  className="w-full h-full object-cover object-center scale-[1.03]"
                />
              </motion.div>

              {/* Layer 5: 4-Sided Burgundy Peony Foreground Frame (Parting Outward Smoothly) */}
              <motion.div
                initial={{ opacity: 0.25, scale: 0.96 }}
                animate={isHeroRevealed ? { opacity: 1, scale: 1.07 } : { opacity: 0.25, scale: 0.96 }}
                transition={{ duration: 1.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-0 z-[20]"
              >
                <img
                  src={MS_ASSETS.layerFrameBunga}
                  alt=""
                  aria-hidden="true"
                  data-ms-parallax="-0.28"
                  className="w-full h-full object-cover object-center scale-[1.06] ms-sway-bush"
                />
              </motion.div>

              <SwayingFloralAsset
                src={MS_ASSETS.bunga04}
                side="left"
                delay={0.28}
                className="absolute -top-6 -left-8 w-28 z-[22] opacity-90"
              />
              <SwayingFloralAsset
                src={MS_ASSETS.bunga12}
                side="right"
                delay={0.32}
                className="absolute -top-5 -right-8 w-28 z-[22] opacity-90"
              />
              <SwayingFloralAsset
                src={MS_ASSETS.bunga01}
                side="bottom"
                delay={0.36}
                className="absolute -bottom-6 -left-9 w-40 z-[22] opacity-92"
              />
              <SwayingFloralAsset
                src={MS_ASSETS.bunga01}
                side="bottom"
                flipX
                delay={0.36}
                className="absolute -bottom-6 -right-9 w-40 z-[22] opacity-92"
              />

              {/* Small Fluttering 3D Butterflies */}
              <FlutteringButterflyCluster />

              {/* Center Hero Couple Typographic Lockup inside Gazebo Sky Arch */}
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 18 }}
                animate={
                  isHeroRevealed ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.92, y: 18 }
                }
                transition={{ duration: 1.0, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-[18] w-full max-w-[300px] text-center"
              >
                <div
                  className="px-5 py-12 rounded-[160px]"
                  style={{
                    background:
                      'radial-gradient(ellipse at center, rgba(251,243,240,0.85) 0%, rgba(251,243,240,0.52) 60%, transparent 86%)',
                  }}
                >
                  <p
                    className="text-[31px] text-[#333333] leading-[1.3] mb-3 drop-shadow-[0_1px_6px_rgba(255,255,255,0.9)]"
                    style={{ fontFamily: FONT_SCRIPT }}
                  >
                    {d.coverSubtitle || 'The Wedding Of'}
                  </p>

                  {d.showSecondPerson !== false ? (
                    <div
                      className="text-[48px] font-semibold uppercase text-[#550000] leading-[1.12] tracking-[0.04em] drop-shadow-[0_2px_10px_rgba(255,255,255,0.9)]"
                      style={{ fontFamily: FONT_DISPLAY }}
                    >
                      <div>{d.groomShort}</div>
                      <div
                        className="text-[46px] font-normal lowercase my-0.5 text-[#550000]"
                        style={{ fontFamily: FONT_SCRIPT }}
                      >
                        &amp;
                      </div>
                      <div>{d.brideShort}</div>
                    </div>
                  ) : (
                    <div
                      className="text-[44px] font-semibold uppercase text-[#550000] leading-[1.15]"
                      style={{ fontFamily: FONT_DISPLAY }}
                    >
                      {d.groomShort}
                    </div>
                  )}

                  {/* Minimalist Mouse Scroll Indicator */}
                  <div
                    aria-hidden="true"
                    className="mt-9 mx-auto w-6 h-10 rounded-full border-2 border-[#333333]/80 bg-white/35 flex justify-center pt-1.5 shadow-xs"
                  >
                    <span className="w-1 h-2 rounded-full bg-[#550000] ms-wheel-dot" />
                  </div>

                  {/* QR Check-In Button below Scroll Indicator */}
                  {d.showQr && d.qrValue && (
                    <div className="mt-5 flex justify-center">
                      <button
                        type="button"
                        onClick={() => setQrModalOpen(true)}
                        className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-[12px] font-bold uppercase tracking-[0.14em] text-white border border-[#D4AF6A]/65 shadow-[0_8px_22px_rgba(85,0,0,0.28)] transition-transform duration-300 hover:scale-95 active:scale-90 cursor-pointer"
                        style={{
                          backgroundImage: 'linear-gradient(75deg, #820000 0%, #550000 100%)',
                          fontFamily: FONT_SANS,
                        }}
                      >
                        <QrCode className="w-3.5 h-3.5 text-[#FDE8CD]" />
                        <span>QR Check-In</span>
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            </section>
          </MotionSection>

          {/* -----------------------------------------------------------------
              SECTION 2: DOME ARCH PORTRAIT + MONOGRAM + AR-RUM 21 QUOTE
             ----------------------------------------------------------------- */}
          <MotionSection name="hero">
            <section className="relative px-6 py-12 bg-[#610000] ms-songket-tile overflow-hidden">
              <Reveal variant="fade-up" className="relative z-10 max-w-[390px] mx-auto">
                <div className="rounded-t-[200px] rounded-b-[24px] overflow-hidden ms-blush-paper shadow-[0_22px_50px_rgba(25,0,0,0.48)] border-2 border-[#D4AF6A]/65 relative">
                  <SmallButterfly
                    size={16}
                    wingColor="#5267B5"
                    rimColor="#D4AF6A"
                    flapDur="0.28s"
                    className="absolute top-[52%] right-5 z-30 opacity-85"
                  />

                  {/* Top Arch Couple Image (Customizable via fotoArRum or hidden when 'none') */}
                  {!hideArRumPhoto && arRumPhotoSrc && (
                    <div className="relative aspect-[3/3.4] w-full overflow-hidden border-b-[3px] border-[#D4AF6A]/70">
                      <img
                        data-ms-arrum-photo="true"
                        src={arRumPhotoSrc}
                        alt={d.displayTitle}
                        data-ms-parallax="-0.08"
                        className="w-full h-full object-cover object-center scale-[1.06]"
                      />
                      <div
                        className="absolute inset-x-0 bottom-0 h-16 pointer-events-none"
                        style={{
                          background:
                            'linear-gradient(180deg, transparent 0%, rgba(251, 243, 240, 0.94) 100%)',
                        }}
                      />
                    </div>
                  )}

                  {/* Staggered Initials Monogram & Quote */}
                  <div
                    className={`relative px-6 ${
                      hideArRumPhoto ? 'pt-12' : 'pt-4'
                    } pb-16 text-center`}
                  >
                    {d.showSecondPerson !== false ? (
                      <div className="relative flex items-center justify-center gap-3 mb-5">
                        <span
                          className={`${
                            hideArRumPhoto ? '' : '-mt-5'
                          } text-[70px] font-medium text-[#550000] leading-none`}
                          style={{ fontFamily: FONT_DISPLAY }}
                        >
                          {groomInitial}
                        </span>
                        <span className="relative inline-flex items-center justify-center px-2">
                          <img
                            src={MS_ASSETS.bunga03}
                            alt=""
                            aria-hidden="true"
                            className="w-11 h-11 object-contain opacity-25 pointer-events-none select-none"
                          />
                          <span
                            className="absolute text-[44px] text-[#820000]"
                            style={{ fontFamily: FONT_SCRIPT }}
                          >
                            &amp;
                          </span>
                        </span>
                        <span
                          className="mt-6 text-[70px] font-medium text-[#550000] leading-none"
                          style={{ fontFamily: FONT_DISPLAY }}
                        >
                          {brideInitial}
                        </span>
                      </div>
                    ) : (
                      <div
                        className="text-[64px] font-medium text-[#550000] leading-none mb-4"
                        style={{ fontFamily: FONT_DISPLAY }}
                      >
                        {groomInitial}
                      </div>
                    )}

                    <p className="text-[14px] font-semibold italic leading-[1.6] text-[#333333] relative z-10">
                      {quoteBody}
                    </p>

                    <p className="mt-4 text-[15px] font-bold text-[#550000] tracking-wide relative z-10">
                      {quoteSource}
                    </p>

                    {/* Real Watercolor Peony Bottom Trim */}
                    <SwayingFloralAsset
                      src={MS_ASSETS.bunga01}
                      side="bottom"
                      className="pointer-events-none absolute -bottom-3 -left-5 w-36 opacity-90"
                    />
                    <SwayingFloralAsset
                      src={MS_ASSETS.bunga13}
                      side="bottom"
                      flipX
                      className="pointer-events-none absolute -bottom-3 -right-5 w-36 opacity-90"
                    />
                  </div>
                </div>
              </Reveal>
            </section>
          </MotionSection>

          {/* -----------------------------------------------------------------
              SECTION 3: GROOM & BRIDE PROFILES (DOUBLE-ENDED PILL ARCH)
             ----------------------------------------------------------------- */}
          <MotionSection name="couple">
            <section className="relative px-4 py-12 ms-blush-paper overflow-hidden">
              <img
                src={MS_ASSETS.bgOvalArsip}
                alt=""
                aria-hidden="true"
                data-ms-parallax="-0.08"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-85 scale-[1.06]"
              />
              <FlyingBirdsFlock className="top-[4%]" />
              <SwayingFloralAsset
                src={MS_ASSETS.bunga04}
                side="left"
                className="pointer-events-none absolute -top-2 -left-6 w-32 opacity-90"
              />
              <SwayingFloralAsset
                src={MS_ASSETS.bunga02}
                side="right"
                className="pointer-events-none absolute bottom-2 -right-6 w-36 opacity-90"
              />
              <SmallButterfly
                size={17}
                wingColor="#8B4B75"
                rimColor="#D4AF6A"
                className="absolute top-[18%] right-5 z-20 opacity-85"
              />

              <div className="relative z-10 max-w-[404px] mx-auto p-1.5 rounded-[210px] border border-[#D4AF6A]/75 shadow-[0_14px_38px_rgba(85,0,0,0.14)]">
                <div className="rounded-[205px] border-[4px] border-[#550000] bg-[#FAF0EC]/92 px-6 py-16 text-center relative overflow-hidden">
                  <Reveal variant="fade-up" className="space-y-3 mb-9">
                    <h2
                      className="text-[34px] font-medium text-[#333333] leading-[1.2]"
                      style={{ fontFamily: FONT_SCRIPT }}
                    >
                      {d.showSecondPerson !== false ? 'Groom & Bride' : d.person1Role || 'Profil Utama'}
                    </h2>
                    <p className="text-[13.5px] font-bold text-[#550000]">
                      Assalamu’alaikum Warahmatullahi Wabarakatuh
                    </p>
                    <p className="text-[13.5px] leading-[1.6] text-[#333333] max-w-[300px] mx-auto">
                      {d.eventType === 'wedding' &&
                      (!d.openingGreeting ||
                        d.openingGreeting.includes('Dengan penuh rasa syukur dan bahagia'))
                        ? 'Maha Suci Allah yang telah menciptakan makhluk-Nya berpasang-pasangan. Ya Allah semoga ridho-Mu tercurah mengiringi pernikahan kami.'
                        : d.openingGreeting}
                    </p>
                  </Reveal>

                  {/* Groom Profile */}
                  <Reveal variant="fade-right" className="relative flex flex-col items-center">
                    <div className="relative w-[196px] h-[256px] mb-4">
                      <SwayingFloralAsset
                        src={MS_ASSETS.bunga03}
                        side="right"
                        className="absolute -top-6 -right-8 w-24 h-24 z-20 opacity-95"
                      />
                      <SwayingFloralAsset
                        src={MS_ASSETS.bunga11}
                        side="left"
                        className="absolute -bottom-6 -left-8 w-24 h-24 z-20 opacity-95"
                      />
                      <div className="w-full h-full rounded-[105px] p-1 border-2 border-[#D4AF6A] bg-white shadow-lg relative z-10">
                        <div className="w-full h-full rounded-[100px] overflow-hidden border-[2.5px] border-[#550000]">
                          <img
                            src={d.photoGroom}
                            alt={d.groom}
                            className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-105"
                          />
                        </div>
                      </div>
                    </div>

                    <p
                      className="text-[36px] text-[#550000] leading-none mt-1"
                      style={{ fontFamily: FONT_SCRIPT }}
                    >
                      {d.groomShort}
                    </p>
                    <h3
                      className="text-[25px] font-semibold text-[#333333] leading-snug mt-1"
                      style={{ fontFamily: FONT_DISPLAY }}
                    >
                      {d.groom}
                    </h3>
                    {(d.showSecondPerson !== false ||
                      d.person1Subline ||
                      d.groomFather ||
                      d.groomMother) && (
                      <p className="text-[13.5px] leading-[1.55] text-[#333333] mt-1">
                        {d.showSecondPerson !== false ? (
                          <span className="font-bold block">
                            {d.groomChildOrder || 'Putra Terakhir'} dari
                          </span>
                        ) : (
                          d.person1Subline && <span className="font-bold block">{d.person1Subline}</span>
                        )}
                        {(d.groomFather || d.groomMother) && (
                          <span>
                            {d.groomFather}
                            {d.groomFather && d.groomMother ? ' & ' : ''}
                            {d.groomMother}
                          </span>
                        )}
                      </p>
                    )}
                    {d.groomInstagram && (
                      <a
                        href={`https://instagram.com/${d.groomInstagram.replace(/^@/, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1.5 rounded-[20px] px-4 py-1.5 text-[12px] text-white shadow-sm hover:scale-95 transition-transform"
                        style={{
                          backgroundImage: 'linear-gradient(75deg, #820000 0%, #550000 100%)',
                        }}
                      >
                        <span className="font-semibold">@{d.groomInstagram.replace(/^@/, '')}</span>
                      </a>
                    )}
                  </Reveal>

                  {/* Bride Profile */}
                  {d.showSecondPerson !== false && (
                    <>
                      <Reveal variant="zoom-in" className="my-8 flex items-center justify-center">
                        <div className="flex items-center gap-3">
                          <span className="h-px w-10 bg-[#D4AF6A]" />
                          <span className="relative inline-flex items-center justify-center">
                            <img
                              src={MS_ASSETS.bunga03}
                              alt=""
                              aria-hidden="true"
                              className="w-10 h-10 object-contain opacity-25 pointer-events-none select-none"
                            />
                            <span
                              className="absolute text-[46px] text-[#550000] leading-none"
                              style={{ fontFamily: FONT_SCRIPT }}
                            >
                              &amp;
                            </span>
                          </span>
                          <span className="h-px w-10 bg-[#D4AF6A]" />
                        </div>
                      </Reveal>

                      <Reveal variant="fade-left" className="relative flex flex-col items-center">
                        <div className="relative w-[196px] h-[256px] mb-4">
                          <SwayingFloralAsset
                            src={MS_ASSETS.bunga03}
                            side="right"
                            className="absolute -top-6 -right-8 w-24 h-24 z-20 opacity-95"
                          />
                          <SwayingFloralAsset
                            src={MS_ASSETS.bunga11}
                            side="left"
                            className="absolute -bottom-6 -left-8 w-24 h-24 z-20 opacity-95"
                          />
                          <div className="w-full h-full rounded-[105px] p-1 border-2 border-[#D4AF6A] bg-white shadow-lg relative z-10">
                            <div className="w-full h-full rounded-[100px] overflow-hidden border-[2.5px] border-[#550000]">
                              <img
                                src={d.photoBride}
                                alt={d.bride}
                                className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-105"
                              />
                            </div>
                          </div>
                        </div>

                        <p
                          className="text-[36px] text-[#550000] leading-none mt-1"
                          style={{ fontFamily: FONT_SCRIPT }}
                        >
                          {d.brideShort}
                        </p>
                        <h3
                          className="text-[25px] font-semibold text-[#333333] leading-snug mt-1"
                          style={{ fontFamily: FONT_DISPLAY }}
                        >
                          {d.bride}
                        </h3>
                        <p className="text-[13.5px] leading-[1.55] text-[#333333] mt-1">
                          <span className="font-bold block">
                            {d.brideChildOrder || 'Putri Pertama'} dari
                          </span>
                          <span>
                            {d.brideFather} &amp; {d.brideMother}
                          </span>
                        </p>
                        {d.brideInstagram && (
                          <a
                            href={`https://instagram.com/${d.brideInstagram.replace(/^@/, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-flex items-center gap-1.5 rounded-[20px] px-4 py-1.5 text-[12px] text-white shadow-sm hover:scale-95 transition-transform"
                            style={{
                              backgroundImage: 'linear-gradient(75deg, #820000 0%, #550000 100%)',
                            }}
                          >
                            <span className="font-semibold">
                              @{d.brideInstagram.replace(/^@/, '')}
                            </span>
                          </a>
                        )}
                      </Reveal>
                    </>
                  )}
                </div>
              </div>
            </section>
          </MotionSection>

          {/* -----------------------------------------------------------------
              SECTION 4: SAVE THE DATE BANNER + COUNTDOWN + AKAD & RESEPSI
             ----------------------------------------------------------------- */}
          <MotionSection name="events">
            <section className="relative bg-[#610000] ms-songket-tile overflow-hidden pb-14">
              {/* Top Atmospheric B&W Photo Fading Into Maroon */}
              <div className="relative pt-16 pb-10 px-6 text-center overflow-hidden">
                <div className="absolute inset-0 z-0 pointer-events-none">
                  <img
                    src={d.gallery?.[0] || d.photoCover}
                    alt=""
                    data-ms-parallax="-0.1"
                    className="w-full h-full object-cover grayscale contrast-125 opacity-45 scale-[1.08]"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(25,2,5,0.42) 0%, rgba(97,0,0,0.88) 65%, #610000 100%)',
                    }}
                  />
                </div>

                <Reveal variant="fade-up" className="relative z-10 max-w-[360px] mx-auto">
                  <h2
                    className="text-[36px] text-white leading-tight mb-5"
                    style={{ fontFamily: FONT_SCRIPT }}
                  >
                    {d.countdownTitle && d.countdownTitle !== 'Menuju Hari Bahagia Kami'
                      ? d.countdownTitle
                      : 'Save The Date'}
                  </h2>

                  {/* 4-Box Countdown Grid with White Outlines */}
                  <div className="grid grid-cols-4 gap-2.5">
                    {[
                      { label: 'Hari', val: d.timeLeft.days },
                      { label: 'Jam', val: d.timeLeft.hours },
                      { label: 'Menit', val: d.timeLeft.minutes },
                      { label: 'Detik', val: d.timeLeft.seconds },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="rounded-[10px] border border-white bg-black/20 backdrop-blur-xs py-2.5 px-1 text-white"
                      >
                        <div
                          className="text-[24px] font-bold leading-none tabular-nums"
                          style={{ fontFamily: FONT_DISPLAY }}
                        >
                          {String(item.val ?? 0).padStart(2, '0')}
                        </div>
                        <div className="text-[12.5px] text-[#FDE8CD] mt-1">{item.label}</div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6">
                    <a
                      href={d.googleCalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-[25px] bg-white/95 hover:bg-white text-[#550000] text-[13.5px] font-bold px-6 py-2.5 shadow-lg transition hover:scale-95"
                    >
                      <Calendar className="w-4 h-4" />
                      <span>Simpan Tanggal</span>
                    </a>
                  </div>
                </Reveal>
              </div>

              {/* Event Cards Stack framed with Watercolor Floral Borders */}
              <div className="relative z-10 px-6 space-y-7 max-w-[404px] mx-auto">
                {[
                  {
                    ev: d.akad,
                    parts: akadDate,
                    defaultTitle: d.eventType === 'wedding' ? 'AKAD NIKAH' : 'ACARA UTAMA',
                    showMap: Boolean(d.akad?.mapUrl),
                  },
                  ...(d.showSecondEvent !== false
                    ? [
                        {
                          ev: d.resepsi,
                          parts: resepsiDate,
                          defaultTitle: 'RESEPSI',
                          showMap: Boolean(
                            d.resepsi?.mapUrl && d.resepsi?.mapUrl !== d.akad?.mapUrl
                          ),
                        },
                      ]
                    : []),
                ].map(({ ev, parts, defaultTitle, showMap }, idx) => (
                  <Reveal
                    key={idx}
                    variant={idx % 2 === 0 ? 'fade-right' : 'fade-left'}
                    className="relative rounded-[20px] ms-blush-paper border-2 border-[#D4AF6A] shadow-[0_14px_34px_rgba(20,0,0,0.38)] px-6 py-12 text-center overflow-hidden"
                  >
                    <img
                      src={MS_ASSETS.bgOvalArsip}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-55"
                    />
                    <img
                      src={MS_ASSETS.layerFrameBunga}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-70 scale-[1.03]"
                    />
                    <SwayingFloralAsset
                      src={MS_ASSETS.bunga03}
                      side="left"
                      className="absolute -top-4 -left-4 w-24 opacity-90"
                    />
                    <SwayingFloralAsset
                      src={MS_ASSETS.bunga02}
                      side="right"
                      className="absolute -bottom-4 -right-4 w-24 opacity-90"
                    />

                    <div className="relative z-10 px-2">
                      <h3
                        className="text-[26px] font-bold uppercase tracking-[0.06em] text-[#333333]"
                        style={{ fontFamily: FONT_DISPLAY }}
                      >
                        {ev?.judul || defaultTitle}
                      </h3>

                      <div className="w-[75%] h-px bg-[#550000]/75 mx-auto my-3" />

                      <p
                        className="text-[42px] text-[#000000] leading-none mt-2"
                        style={{ fontFamily: FONT_SCRIPT }}
                      >
                        {parts.dayName}
                      </p>
                      <p
                        className="text-[60px] font-bold text-[#550000] leading-[1.08]"
                        style={{ fontFamily: FONT_DISPLAY }}
                      >
                        {parts.dayNum}
                      </p>
                      <p
                        className="text-[20px] font-semibold uppercase tracking-[0.08em] text-[#333333]"
                        style={{ fontFamily: FONT_DISPLAY }}
                      >
                        {parts.monthYear}
                      </p>

                      <div className="mt-3 inline-flex items-center justify-center gap-2 text-[#333333]">
                        <Clock className="w-4 h-4 text-[#550000]" />
                        <span
                          className="text-[17px] font-semibold"
                          style={{ fontFamily: FONT_DISPLAY }}
                        >
                          {ev?.waktu}
                        </span>
                      </div>

                      <div className="mt-5 space-y-1">
                        <p className="text-[17px] font-bold text-[#333333]">Lokasi Acara</p>
                        <p className="text-[14px] font-bold text-[#550000]">{ev?.lokasi}</p>
                        {ev?.alamat && (
                          <p className="text-[13px] leading-[1.6] text-[#333333]/90 max-w-[260px] mx-auto">
                            {ev.alamat}
                          </p>
                        )}
                      </div>

                      {showMap && (
                        <div className="mt-5">
                          <a
                            href={ev.mapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-[20px] px-5 py-2 text-[13px] text-white border border-[#D4AF6A]/60 shadow-md hover:scale-95 transition-transform"
                            style={{
                              backgroundImage: 'linear-gradient(75deg, #820000 0%, #550000 100%)',
                            }}
                          >
                            <MapPin className="w-3.5 h-3.5" />
                            <span>Google Maps</span>
                          </a>
                        </div>
                      )}
                    </div>
                  </Reveal>
                ))}

                {/* Optional Seat Plan Image Card */}
                {d.seatPlanImage && (
                  <Reveal
                    variant="fade-up"
                    className="rounded-[20px] ms-blush-paper border-2 border-[#D4AF6A] p-6 text-center space-y-3 shadow-lg"
                  >
                    <h3
                      className="text-[22px] font-bold uppercase text-[#550000]"
                      style={{ fontFamily: FONT_DISPLAY }}
                    >
                      {d.seatPlanTitle || 'Seat Plan'}
                    </h3>
                    <p className="text-[12.5px] text-[#333333]">{d.seatPlanCaption}</p>
                    <img
                      src={d.seatPlanImage}
                      alt={d.seatPlanTitle || 'Seat Plan'}
                      className="w-full rounded-xl border border-[#550000]/25 object-contain max-h-80 mx-auto"
                    />
                  </Reveal>
                )}
              </div>
            </section>
          </MotionSection>

          {/* -----------------------------------------------------------------
              SECTION 5: DRESSCODE SWATCHES CARD
             ----------------------------------------------------------------- */}
          {d.showDresscode && (
            <MotionSection name="events">
              <section className="relative px-5 py-12 ms-blush-paper overflow-hidden">
                <img
                  src={MS_ASSETS.bgOvalArsip}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-80"
                />
                <SwayingFloralAsset
                  src={MS_ASSETS.bunga12}
                  side="left"
                  className="pointer-events-none top-2 -left-6 absolute w-32 opacity-90"
                />
                <SwayingFloralAsset
                  src={MS_ASSETS.bunga02}
                  side="right"
                  className="pointer-events-none bottom-0 -right-6 absolute w-32 opacity-90"
                />
                <SmallButterfly
                  size={15}
                  wingColor="#5267B5"
                  rimColor="#D4AF6A"
                  className="absolute top-6 right-8 z-20 opacity-85"
                />

                <Reveal variant="zoom-in" className="relative z-10 max-w-[390px] mx-auto">
                  <div className="p-1.5 rounded-[22px] border border-[#D4AF6A]">
                    <div className="rounded-[20px] border-[4px] border-[#550000] bg-[#FAF0EC]/94 px-6 py-8 text-center shadow-[0_10px_28px_rgba(85,0,0,0.12)]">
                      <h2
                        className="text-[32px] text-[#333333] leading-tight"
                        style={{ fontFamily: FONT_SCRIPT }}
                      >
                        {d.dresscodeTitle || 'Dresscode'}
                      </h2>
                      <p className="mt-3 text-[13.5px] leading-[1.6] text-[#333333]">
                        {d.dresscodeText ||
                          'Kami dengan hormat menganjurkan tamu kami untuk mengenakan warna-warna ini untuk hari istimewa kami.'}
                      </p>

                      <div className="mt-6 flex items-center justify-center gap-4 flex-wrap">
                        {swatches.map((hex, i) => (
                          <div key={i} className="flex flex-col items-center gap-1.5">
                            <span
                              className="w-11 h-11 rounded-full border-2 border-[#D4AF6A] shadow-[0_3px_10px_rgba(0,0,0,0.16)] transition-transform duration-300 hover:scale-110"
                              style={{ backgroundColor: hex }}
                              title={hex}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </Reveal>
              </section>
            </MotionSection>
          )}

          {/* -----------------------------------------------------------------
              SECTION 6: LOVE STORY VERTICAL HEART TIMELINE
             ----------------------------------------------------------------- */}
          {storiesToRender.length > 0 && (
            <MotionSection name="stories">
              <section className="relative px-5 py-14 bg-[#610000] ms-songket-tile overflow-hidden">
                <Reveal variant="fade-up" className="text-center mb-9">
                  <h2
                    className="text-[36px] text-white leading-tight"
                    style={{ fontFamily: FONT_SCRIPT }}
                  >
                    {d.storiesTitle && d.storiesTitle !== 'OUR STORIES'
                      ? d.storiesTitle
                      : 'Love Story'}
                  </h2>
                  <SongketDivider light />
                </Reveal>

                <div className="relative max-w-[396px] mx-auto pl-11 space-y-7">
                  {/* Continuous White-Gold Vertical Spine */}
                  <div
                    aria-hidden="true"
                    className="absolute left-[14px] top-4 bottom-4 w-[2px] bg-gradient-to-b from-[#D4AF6A] via-white/80 to-[#D4AF6A]"
                  />

                  {storiesToRender.map((story, idx) => {
                    const rawStoryImg = String(story.image ?? story.foto ?? '').trim();
                    const hideStoryImg = rawStoryImg.toLowerCase() === 'none';
                    const storyImg = hideStoryImg
                      ? ''
                      : rawStoryImg ||
                        d.gallery?.[idx % (d.gallery?.length || 1)] ||
                        d.photoCover;
                    return (
                      <Reveal key={idx} variant="fade-left" delay={idx * 90} className="relative">
                        {/* Heart Marker on Spine */}
                        <span
                          aria-hidden="true"
                          className="absolute -left-[41px] top-4 w-7 h-7 rounded-full bg-white border-2 border-[#D4AF6A] text-[#550000] flex items-center justify-center shadow-md z-10"
                        >
                          <Heart className="w-3.5 h-3.5 fill-[#550000]" />
                        </span>

                        {/* Left-Pointing Triangle Pointer */}
                        <span
                          aria-hidden="true"
                          className="absolute -left-[8px] top-6 w-0 h-0 border-y-[7px] border-y-transparent border-r-[8px] border-r-[#F4F2F0]"
                        />

                        {/* Milestone Card */}
                        <div className="rounded-[12px] bg-[#F4F2F0] p-3.5 pb-5 shadow-[0_8px_22px_rgba(0,0,0,0.24)] border border-[#D4AF6A]/45">
                          {storyImg && (
                            <div className="aspect-[16/10] w-full rounded-[9px] overflow-hidden mb-3.5 bg-stone-200">
                              <img
                                data-ms-story-photo={idx}
                                src={storyImg}
                                alt={story.judul}
                                loading="lazy"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                          {story.tahun && (
                            <span
                              className="inline-block mb-1 px-2 py-0.5 rounded-full bg-[#550000]/10 text-[#550000] text-[10px] font-bold tracking-wider"
                              style={{ fontFamily: FONT_SANS }}
                            >
                              {story.tahun}
                            </span>
                          )}
                          <h3 className="text-[16px] font-bold text-[#550000] leading-snug mb-1.5">
                            {story.judul}
                          </h3>
                          <p className="text-[13.5px] leading-[1.55] text-[#333333]">
                            {story.cerita}
                          </p>
                        </div>
                      </Reveal>
                    );
                  })}
                </div>
              </section>
            </MotionSection>
          )}

          {/* -----------------------------------------------------------------
              SECTION 7: OUR MOMENTS (FEATURED STACK + 3-COL GRID GALLERY)
             ----------------------------------------------------------------- */}
          {((d.gallery && d.gallery.length > 0) || d.preweddingVideoUrl) && (
            <MotionSection name="gallery">
              <section className="relative px-5 py-14 bg-[#550000] ms-songket-tile overflow-hidden">
                <Reveal variant="fade-up" className="text-center mb-7">
                  <h2
                    className="text-[36px] text-white leading-tight"
                    style={{ fontFamily: FONT_SCRIPT }}
                  >
                    {d.momentsTitle && d.momentsTitle !== 'OUR MOMENTS'
                      ? d.momentsTitle
                      : 'Our Moments'}
                  </h2>
                  <SongketDivider light />
                </Reveal>

                <div className="max-w-[396px] mx-auto space-y-3">
                  {/* Optional Prewedding Video Player */}
                  {d.preweddingVideoUrl && (
                    <Reveal variant="zoom-in">
                      <div className="w-full aspect-video rounded-[12px] overflow-hidden border border-[#D4AF6A]/60 bg-black shadow-lg mb-3">
                        {!isVideoPlaying ? (
                          <button
                            type="button"
                            onClick={() => setIsVideoPlaying(true)}
                            className="group relative w-full h-full block cursor-pointer"
                            aria-label="Putar Video Prewedding"
                          >
                            <img
                              src={d.gallery?.[0] || d.photoCover}
                              alt="Video Cover"
                              className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                              <span className="w-14 h-14 rounded-full bg-[#550000]/90 border-2 border-[#D4AF6A] flex items-center justify-center text-white shadow-xl group-hover:scale-110 transition-transform">
                                <Play className="w-6 h-6 fill-white ml-0.5" />
                              </span>
                            </div>
                          </button>
                        ) : youtubeEmbed ? (
                          <iframe
                            src={`${youtubeEmbed}${youtubeEmbed.includes('?') ? '&' : '?'}autoplay=1`}
                            title="Video Prewedding"
                            className="w-full h-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        ) : (
                          <video
                            src={d.preweddingVideoUrl}
                            controls
                            autoPlay
                            playsInline
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                    </Reveal>
                  )}

                  {/* Top Featured Editorial Photos */}
                  {featuredGallery.map((photoUrl, idx) => (
                    <Reveal key={`feat-${idx}`} variant="fade-up" delay={idx * 80}>
                      <button
                        type="button"
                        onClick={() => d.openLightbox(idx)}
                        className="group relative w-full aspect-[4/5] rounded-[10px] overflow-hidden border border-[#D4AF6A]/45 bg-black/25 shadow-md cursor-pointer block"
                      >
                        <img
                          src={photoUrl}
                          alt={`Momen ${idx + 1}`}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <span className="absolute bottom-2.5 right-2.5 w-7 h-7 rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                          <ZoomIn className="w-3.5 h-3.5" />
                        </span>
                      </button>
                    </Reveal>
                  ))}

                  {/* 3-Column Thumbnail Grid */}
                  {gridGallery.length > 0 && (
                    <div className="grid grid-cols-3 gap-2.5 pt-1">
                      {gridGallery.map((photoUrl, idx) => {
                        const globalIdx = idx + featuredGallery.length;
                        return (
                          <Reveal key={`grid-${globalIdx}`} variant="zoom-in" delay={idx * 60}>
                            <button
                              type="button"
                              onClick={() => d.openLightbox(globalIdx)}
                              className="group relative w-full aspect-[3/4] rounded-[8px] overflow-hidden border border-[#D4AF6A]/40 bg-black/25 cursor-pointer block"
                            >
                              <img
                                src={photoUrl}
                                alt={`Galeri ${globalIdx + 1}`}
                                loading="lazy"
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                              />
                            </button>
                          </Reveal>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>
            </MotionSection>
          )}

          {/* -----------------------------------------------------------------
              SECTION 8: WEDDING GIFT (ATM SILK-WAVE CARDS + KADO + WA CONFIRM)
             ----------------------------------------------------------------- */}
          {((d.showDonation && d.bankAccounts.length > 0) || (d.showGift && d.giftAddress)) && (
            <MotionSection name="gift">
              <section className="relative px-5 py-12 ms-blush-paper overflow-hidden">
                <img
                  src={MS_ASSETS.bgOvalArsip}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-80"
                />
                <SwayingFloralAsset
                  src={MS_ASSETS.bunga04}
                  side="left"
                  className="pointer-events-none absolute -top-2 -left-6 w-32 opacity-90"
                />
                <SwayingFloralAsset
                  src={MS_ASSETS.bunga02}
                  side="right"
                  className="pointer-events-none absolute -bottom-2 -right-6 w-32 opacity-90"
                />

                <Reveal variant="fade-up" className="relative z-10 max-w-[396px] mx-auto">
                  <div className="p-1.5 rounded-[22px] border border-[#D4AF6A]">
                    <div className="rounded-[20px] border-[4px] border-[#550000] bg-[#FAF0EC]/95 px-4 py-8 text-center shadow-[0_12px_32px_rgba(85,0,0,0.12)]">
                      <h2
                        className="text-[32px] text-[#333333] leading-tight"
                        style={{ fontFamily: FONT_SCRIPT }}
                      >
                        {d.giftTitle || 'Wedding Gift'}
                      </h2>

                      <p className="mt-3 text-[13.5px] leading-[1.6] text-[#333333] px-2">
                        {d.giftSubtitle}
                      </p>

                      <div className="mt-6 space-y-4 text-left">
                        {/* Bank Transfer ATM Cards */}
                        {d.showDonation &&
                          d.bankAccounts.map((acc, idx) => (
                            <div
                              key={idx}
                              className="relative rounded-[12px] p-4.5 text-white overflow-hidden shadow-[0_8px_22px_rgba(85,0,0,0.28)] border border-[#D4AF6A]/65"
                              style={{
                                background:
                                  'radial-gradient(120% 90% at 95% 15%, rgba(180,35,50,0.55) 0%, transparent 55%), linear-gradient(135deg, #7A101E 0%, #550000 58%, #38030A 100%)',
                              }}
                            >
                              <AtmSatinWavesSvg />

                              <div className="relative z-10 flex items-center justify-between gap-3 mb-4">
                                <div className="inline-flex items-center justify-center bg-white rounded-[8px] px-3 py-1.5 h-9 shadow-xs">
                                  <span
                                    className="text-[13px] font-extrabold tracking-[0.08em] uppercase text-[#550000]"
                                    style={{ fontFamily: FONT_SANS }}
                                  >
                                    {acc.bank}
                                  </span>
                                </div>
                                <EmvChipSvg className="w-10 h-7 shrink-0 drop-shadow" />
                              </div>

                              <div className="relative z-10 space-y-0.5 mb-3">
                                <p className="text-[12.5px] font-bold text-white/90">No Rekening</p>
                                <p
                                  className="text-[15px] font-semibold tracking-[0.08em] text-white tabular-nums"
                                  style={{ fontFamily: FONT_SANS }}
                                >
                                  {acc.nomor}
                                </p>
                              </div>

                              <div className="relative z-10 flex items-end justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="text-[12.5px] font-bold text-white/90">Atas Nama</p>
                                  <p className="text-[14px] italic text-white truncate">
                                    {acc.nama}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => d.copyBank(acc.nomor, idx)}
                                  className="inline-flex items-center gap-1.5 rounded-[25px] bg-white hover:bg-[#FDE8CD] text-[#550000] text-[13px] font-bold px-3.5 py-1 shadow cursor-pointer shrink-0 transition"
                                >
                                  {d.copiedBankIndex === idx ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                                      <span>Tersalin</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3.5 h-3.5" />
                                      <span>Salin</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          ))}

                        {/* Physical Gift Card (Kado) */}
                        {d.showGift && d.giftAddress && (
                          <div
                            className="relative rounded-[12px] p-4.5 text-white overflow-hidden shadow-[0_8px_22px_rgba(85,0,0,0.28)] border border-[#D4AF6A]/65"
                            style={{
                              background:
                                'radial-gradient(120% 90% at 95% 15%, rgba(180,35,50,0.55) 0%, transparent 55%), linear-gradient(135deg, #7A101E 0%, #550000 58%, #38030A 100%)',
                            }}
                          >
                            <AtmSatinWavesSvg />

                            <div className="relative z-10 flex items-center justify-between mb-3">
                              <span className="text-[20px] font-bold text-white">Kado</span>
                              <Gift className="w-7 h-7 text-[#FDE8CD]" />
                            </div>

                            {d.giftRecipient && (
                              <div className="relative z-10 mb-2.5">
                                <p className="text-[12.5px] font-bold text-white/90">
                                  Nama Penerima
                                </p>
                                <p className="text-[13.5px] italic text-white">{d.giftRecipient}</p>
                              </div>
                            )}

                            <div className="relative z-10 flex items-end justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-[12.5px] font-bold text-white/90">
                                  Alamat Penerima
                                </p>
                                <p className="text-[13px] italic leading-relaxed text-white/95">
                                  {d.giftAddress}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={d.copyAddress}
                                className="inline-flex items-center gap-1.5 rounded-[25px] bg-white hover:bg-[#FDE8CD] text-[#550000] text-[13px] font-bold px-3.5 py-1 shadow cursor-pointer shrink-0 transition"
                              >
                                {d.copiedAddress ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                                    <span>Tersalin</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Salin</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Full-Width WhatsApp Confirmation */}
                      <a
                        href={formatWaConfirmUrl(d.giftWa1Phone, d.giftWa1Name || d.brideShort)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-[20px] px-6 py-2.5 text-[13.5px] font-bold text-white border border-[#D4AF6A]/60 shadow-md hover:scale-[0.99] transition-transform"
                        style={{
                          backgroundImage: 'linear-gradient(75deg, #820000 0%, #550000 100%)',
                        }}
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Konfirmasi Transfer</span>
                      </a>
                    </div>
                  </div>
                </Reveal>
              </section>
            </MotionSection>
          )}

          {/* -----------------------------------------------------------------
              SECTION 9: WISHES & ATTENDANCE PILLS + COMMENTS + QR PASS
             ----------------------------------------------------------------- */}
          <MotionSection name="rsvp">
            <section id="rsvp-section" className="relative px-6 py-12 ms-blush-paper overflow-hidden">
              <img
                src={MS_ASSETS.bgOvalArsip}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-80"
              />
              <SwayingFloralAsset
                src={MS_ASSETS.bunga01}
                side="right"
                className="pointer-events-none absolute -top-2 -right-6 w-36 opacity-90"
              />
              <SmallButterfly
                size={15}
                wingColor="#6D4B8E"
                rimColor="#D4AF6A"
                className="absolute top-10 left-7 z-20 opacity-85"
              />

              <Reveal variant="fade-up" className="relative z-10 max-w-[388px] mx-auto space-y-5">
                <div className="text-center space-y-1">
                  <h2
                    className="text-[34px] text-[#333333] leading-tight"
                    style={{ fontFamily: FONT_SCRIPT }}
                  >
                    {d.rsvpTitle && d.rsvpTitle !== 'RSVP' ? d.rsvpTitle : 'Wishes'}
                  </h2>
                  <p className="text-[13.5px] text-[#333333]">
                    {d.rsvpSubtitle && d.rsvpSubtitle !== 'Ucapan & doa'
                      ? d.rsvpSubtitle
                      : 'Berikan doa dan ucapan terbaik untuk kami.'}
                  </p>
                </div>

                <form onSubmit={handleRsvpSubmit} className="space-y-3">
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={d.rsvp.name}
                    onChange={(e) => d.rsvp.setName(e.target.value)}
                    disabled={d.rsvp.hasSubmitted}
                    placeholder="Nama"
                    className="w-full h-10 rounded-[5px] bg-white border border-[#D5DEEA] px-3.5 text-[14px] text-[#44525F] focus:outline-none focus:border-[#550000] disabled:opacity-70"
                  />

                  <textarea
                    rows={3}
                    required
                    maxLength={500}
                    value={d.rsvp.message}
                    onChange={(e) => d.rsvp.setMessage(e.target.value)}
                    disabled={d.rsvp.hasSubmitted}
                    placeholder={
                      d.showSecondPerson !== false
                        ? 'Ucapan & doa untuk kedua mempelai...'
                        : 'Ucapan & doa terbaik...'
                    }
                    className="w-full rounded-[5px] bg-white border border-[#D5DEEA] px-3.5 py-2.5 text-[14px] text-[#44525F] focus:outline-none focus:border-[#550000] disabled:opacity-70"
                  />

                  {/* Attendance Label with Hairlines */}
                  <div className="flex items-center gap-3 pt-1">
                    <span className="h-px flex-1 bg-[#550000]/25" />
                    <span className="text-[13px] font-bold text-[#555555]">
                      Konfirmasi Kehadiran
                    </span>
                    <span className="h-px flex-1 bg-[#550000]/25" />
                  </div>

                  {/* 2 Side-by-Side Attendance Pill Toggles */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { val: 'Hadir', Icon: Check },
                      { val: 'Tidak Hadir', Icon: X },
                    ].map(({ val, Icon }) => {
                      const active = d.rsvp.status === val;
                      return (
                        <button
                          key={val}
                          type="button"
                          disabled={d.rsvp.hasSubmitted}
                          onClick={() => d.rsvp.setStatus(val)}
                          className={`inline-flex items-center justify-center gap-1.5 rounded-[25px] py-2 px-3 text-[13.5px] font-semibold border transition cursor-pointer disabled:opacity-60 ${
                            active
                              ? 'bg-[#550000] text-white border-[#550000] shadow-sm'
                              : 'bg-white/45 text-[#333333] border-[#550000] hover:bg-[#550000]/10'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{val}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="submit"
                    disabled={d.rsvp.hasSubmitted}
                    className="w-full rounded-[25px] bg-[#550000] hover:bg-[#820000] text-white text-[14px] font-semibold py-2.5 shadow-md transition cursor-pointer disabled:opacity-55"
                  >
                    {d.rsvp.hasSubmitted ? 'Ucapan Terkirim' : 'Kirim'}
                  </button>
                </form>

                {/* Live Wishes / Comments Feed */}
                {d.rsvp.list && d.rsvp.list.length > 0 && (
                  <div className="pt-2 space-y-2.5">
                    <div className="max-h-[320px] overflow-y-auto pr-1 space-y-2.5">
                      {paginatedRsvps.map((item, idx) => (
                        <div
                          key={item.id || idx}
                          className="rounded-[8px] bg-white/88 border border-[#D4AF6A]/45 px-4 py-3 text-left shadow-xs space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[14px] font-bold text-[#88775D]">
                              {item.guest_name}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold ${
                                item.attendance_status === 'Hadir'
                                  ? 'bg-[#550000]/10 text-[#550000]'
                                  : 'bg-stone-200 text-stone-700'
                              }`}
                            >
                              {item.attendance_status || 'Hadir'}
                            </span>
                          </div>
                          <p className="text-[13.5px] leading-[1.5] text-[#333333]">
                            {item.message}
                          </p>
                          <p className="text-[10px] text-[#333333]/55">{formatRsvpDate(item)}</p>
                        </div>
                      ))}
                    </div>

                    {totalRsvpPages > 1 && (
                      <div className="flex items-center justify-center gap-2 pt-1">
                        <button
                          type="button"
                          disabled={rsvpPage <= 1}
                          onClick={() => setRsvpPage((p) => Math.max(1, p - 1))}
                          className="px-3 py-1 rounded-full border border-[#550000]/40 text-[#550000] text-[11px] disabled:opacity-40 cursor-pointer"
                        >
                          « Prev
                        </button>
                        <span className="text-[11px] text-[#333333]">
                          {rsvpPage} / {totalRsvpPages}
                        </span>
                        <button
                          type="button"
                          disabled={rsvpPage >= totalRsvpPages}
                          onClick={() => setRsvpPage((p) => Math.min(totalRsvpPages, p + 1))}
                          className="px-3 py-1 rounded-full border border-[#550000]/40 text-[#550000] text-[11px] disabled:opacity-40 cursor-pointer"
                        >
                          Next »
                        </button>
                      </div>
                    )}
                  </div>
                )}

              </Reveal>
            </section>
          </MotionSection>

          {/* -----------------------------------------------------------------
              SECTION 10: CLOSING PHOTO STRIP & TERIMA KASIH
             ----------------------------------------------------------------- */}
          <MotionSection name="closing">
            <section className="relative ms-blush-paper overflow-hidden pb-32">
              {/* Top Photobooth Collage Strip fading smoothly into blush */}
              {closingCollagePhotos.length > 0 && (
                <div className="relative w-full overflow-hidden">
                  <div
                    className={`grid ${
                      closingCollagePhotos.length === 1
                        ? 'grid-cols-1'
                        : closingCollagePhotos.length === 2
                          ? 'grid-cols-2'
                          : 'grid-cols-3'
                    } gap-1 bg-white/80 p-1.5`}
                  >
                    {closingCollagePhotos.map((src, i) => (
                      <div key={i} className="aspect-[3/4] overflow-hidden bg-stone-200">
                        <img
                          src={src}
                          alt={`Kenangan penutup ${i + 1}`}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-24"
                    style={{
                      background:
                        'linear-gradient(180deg, transparent 0%, rgba(251, 243, 240, 0.96) 100%)',
                    }}
                  />
                </div>
              )}

              {/* Gazebo + Rice Terrace Closing Stage with Flying Birds, Peonies & Butterflies */}
              <img
                src={MS_ASSETS.bgTerasFull}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-[78%] object-cover opacity-55"
              />
              <img
                src={MS_ASSETS.layerTamanSawah}
                alt=""
                aria-hidden="true"
                data-ms-parallax="-0.16"
                className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-[80%] object-cover object-bottom opacity-95 scale-[1.04]"
              />
              <SwayingFloralAsset
                src={MS_ASSETS.bunga12}
                side="left"
                className="pointer-events-none absolute bottom-12 -left-6 w-36 opacity-90 z-10"
              />
              <SwayingFloralAsset
                src={MS_ASSETS.bunga01}
                side="bottom"
                flipX
                className="pointer-events-none absolute -bottom-3 -right-6 w-48 opacity-95 z-10"
              />
              <FlyingBirdsFlock className="top-[32%]" />
              <SmallButterfly
                size={18}
                wingColor="#5267B5"
                rimColor="#D4AF6A"
                className="absolute bottom-[22%] right-8 z-20 opacity-90"
              />

              <Reveal
                variant="fade-up"
                className="relative z-20 px-7 pt-8 pb-10 text-center max-w-[360px] mx-auto space-y-4"
              >
                <div
                  className="px-4 py-4 rounded-[36px]"
                  style={{
                    background:
                      'radial-gradient(ellipse at center, rgba(251,243,240,0.85) 0%, rgba(251,243,240,0.5) 68%, transparent 100%)',
                  }}
                >
                  <h2
                    className="text-[36px] text-[#333333] leading-tight"
                    style={{ fontFamily: FONT_SCRIPT }}
                  >
                    {d.closingTitle || 'Terima Kasih'}
                  </h2>

                  <p className="mt-3 text-[13.5px] leading-[1.6] text-[#333333]">
                    {d.closingText}
                  </p>

                  {d.closingGreeting && (
                    <p className="mt-3 text-[13.5px] font-bold text-[#333333]">
                      {d.closingGreeting}
                    </p>
                  )}

                  <div className="pt-4 space-y-1">
                    <p className="text-[14.5px] font-bold text-[#333333]">
                      {d.closingSignoff || 'Kami Yang Berbahagia'}
                    </p>
                    <p
                      className="text-[32px] font-semibold uppercase tracking-[0.05em] text-[#550000] leading-tight"
                      style={{ fontFamily: FONT_DISPLAY }}
                    >
                      {d.showSecondPerson !== false
                        ? `${d.groomShort} & ${d.brideShort}`
                        : d.groomShort}
                    </p>
                  </div>
                </div>
              </Reveal>
            </section>

            {/* -----------------------------------------------------------------
                SECTION 11: SAMSKARA OFFICIAL FOOTER (Replaces reference brand)
               ----------------------------------------------------------------- */}
            <footer className="relative z-20 bg-[#550000] text-white px-6 py-8 text-center border-t border-[#D4AF6A]/45">
              <div className="flex items-center justify-center gap-2.5">
                <DelleaLogo variant="mark" theme="light" size="sm" showTagline={false} />
                <span
                  className="whitespace-nowrap text-[11.5px] sm:text-[12.5px] font-semibold uppercase tracking-[0.18em] text-[#FDE8CD]"
                  style={{ fontFamily: FONT_SANS }}
                >
                  {brandIdentity}
                </span>
              </div>
            </footer>
          </MotionSection>
        </div>

        {/* Floating Music Disc Control (SAMSKARA Maroon-Gold) */}
        {d.isOpened && (
          <button
            type="button"
            onClick={d.toggleMusic}
            aria-label={d.isPlayingMusic ? 'Jeda Musik' : 'Putar Musik'}
            className="fixed bottom-[32px] right-[18px] z-40 w-[38px] h-[38px] rounded-full bg-[#550000]/92 backdrop-blur-md border border-[#D4AF6A]/70 flex items-center justify-center text-[#FDE8CD] shadow-[0_6px_18px_rgba(85,0,0,0.45)] hover:scale-110 transition cursor-pointer"
          >
            <Disc
              className={`w-5 h-5 ${d.isPlayingMusic ? 'animate-spin' : 'opacity-70'}`}
              style={{ animationDuration: '3s' }}
            />
          </button>
        )}

        <InvitationFloatingControls
          isOpened={d.isOpened}
          guest={guest}
          guestName={d.guestName}
          guestCategory={d.guestCategory}
          guestPax={d.guestPax}
          qrValue={d.qrValue}
          showQr={d.showQr}
          showQrFloater={false}
          theme="maroon"
          invitationTitle={
            d.showSecondPerson !== false ? `${d.groomShort} & ${d.brideShort}` : d.groomShort
          }
          accentColor="#D4AF6A"
          isOpen={qrModalOpen}
          onOpenChange={setQrModalOpen}
        />

        <GalleryLightbox
          photos={d.gallery}
          activeIndex={d.gallerySelected}
          isOpen={d.isLightboxOpen}
          onClose={() => d.setIsLightboxOpen(false)}
          onIndexChange={d.setGallerySelected}
        />
      </main>
    </div>
  );
};
