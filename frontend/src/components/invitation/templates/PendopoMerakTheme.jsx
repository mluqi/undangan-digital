import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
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
} from "lucide-react";
import { DelleaLogo } from "../../ui/DelleaLogo";
import { GalleryLightbox } from "../GalleryLightbox";
import { InvitationFloatingControls } from "../InvitationFloatingControls";
import { Reveal } from "../Reveal";
import { MotionSection, useInvitationMotion } from "../MotionConfigContext";
import { useInvitationData, formatRsvpDate } from "../useInvitationData";

const PENDOPO_OPENING_VIDEO = "/videos/pendopo-merak-opening.mp4";
const INTRO_SAFETY_MS = 7200;
const INTRO_CROSSFADE_DEFAULT_S = 4.65;

export const PM_ASSETS = {
  amplopTertutup: "/images/pendopo-merak/01-amplop-gebyok-tertutup.png",
  pendopoPenuh: "/images/pendopo-merak/02-pendopo-joglo-penuh.png",
  latarOvalKeraton: "/images/pendopo-merak/03-latar-oval-keraton.jpg",
  bingkaiAtasRonce: "/images/pendopo-merak/04-bingkai-atas-ronce-batik.png",
  tamanBawahMerak: "/images/pendopo-merak/05-taman-bawah-merak-teratai.png",
  ornamenBungaSudut: "/images/pendopo-merak/06-ornamen-bunga-sudut.png",
  pendopoJogloTengah: "/images/pendopo-merak/07-pendopo-joglo-tengah.png",
};

const DEFAULT_AR_RUM =
  "“Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.”";

const DEFAULT_PENDOPO_STORIES = [
  {
    tahun: "2022",
    judul: "Pertemuan Pertama",
    cerita:
      "Berawal dari pertemuan sederhana yang tidak pernah direncanakan, percakapan hangat membuka jalan bagi kami untuk saling mengenal kepribadian dan nilai hidup masing-masing.",
  },
  {
    tahun: "2024",
    judul: "Merajut Kasih & Restu",
    cerita:
      "Seiring waktu berjalan, doa dan dukungan kedua keluarga menguatkan langkah kami untuk saling menjaga dalam ketulusan serta komitmen yang dewasa.",
  },
  {
    tahun: "2026",
    judul: "Menuju Ikatan Suci",
    cerita:
      "Atas izin dan ridho Tuhan Yang Maha Esa, kami memantapkan hati untuk melangkah ke pelaminan dan membangun mahligai rumah tangga yang sakinah, mawaddah, warahmah.",
  },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#8F2426", "#4E6B56", "#B6965E", "#F5EFE2"];

const FONT_DISPLAY =
  "'Cinzel', 'Cormorant Infant', 'Cormorant Garamond', Georgia, serif";
const FONT_SERIF_HEAD =
  "'Cormorant Infant', 'Cormorant Garamond', Georgia, serif";
const FONT_SCRIPT = "'Pinyon Script', 'Great Vibes', cursive";
const FONT_BODY = "'Cormorant Garamond', 'Lora', Georgia, serif";
const FONT_SANS = "'Plus Jakarta Sans', 'Quicksand', sans-serif";

const parseDateBreakdown = (raw = "") => {
  const str = String(raw || "").trim();
  const commaParts = str.split(",");
  const dayName = commaParts.length > 1 ? commaParts[0].trim() : "Minggu";
  const rest = (
    commaParts.length > 1 ? commaParts.slice(1).join(",") : str
  ).trim();
  const tokens = rest.split(/\s+/).filter(Boolean);

  if (tokens.length >= 3) {
    return {
      dayName,
      dayNum: tokens[0].padStart(2, "0"),
      monthYear: `${tokens[1]} ${tokens[2]}`.toUpperCase(),
    };
  }
  return {
    dayName: "Minggu",
    dayNum: "15",
    monthYear: "NOVEMBER 2026",
  };
};

const extractInitial = (name = "") => {
  const cleaned = String(name || "").trim();
  return cleaned ? cleaned.charAt(0).toUpperCase() : "A";
};

const formatWaConfirmUrl = (phone = "", recipient = "") => {
  const rawDigits = String(phone || "085702544446").replace(/[^0-9]/g, "");
  const normalized = rawDigits.startsWith("0")
    ? `62${rawDigits.slice(1)}`
    : rawDigits || "628570254446";
  const msg = encodeURIComponent(
    `Halo${recipient ? ` ${recipient}` : ""}, saya ingin mengkonfirmasi bahwa telah mengirimkan tanda kasih.`,
  );
  return `https://wa.me/${normalized}?text=${msg}`;
};

const getYoutubeEmbedUrl = (url = "") => {
  if (!url) return null;
  const trimmed = String(url).trim();
  const shortsMatch = trimmed.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]+)/i);
  if (shortsMatch)
    return `https://www.youtube.com/embed/${shortsMatch[1]}?rel=0`;
  const watchMatch = trimmed.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/i,
  );
  if (watchMatch) return `https://www.youtube.com/embed/${watchMatch[1]}?rel=0`;
  if (trimmed.includes("youtube.com/embed/")) return trimmed;
  return null;
};

/* =====================================================================
   MULTI-LAYER PARALLAX HOOK (Supports window & Template Builder scrollRootRef)
   ===================================================================== */
const useLayerParallax = (
  containerRef,
  enabled = true,
  scrollRootRef = null,
) => {
  useEffect(() => {
    const root = containerRef?.current;
    if (!enabled || !root || typeof window === "undefined") return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
      return undefined;

    const layers = Array.from(root.querySelectorAll("[data-pm-parallax]"));
    if (!layers.length) return undefined;

    const scrollTarget = scrollRootRef?.current;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const vh = scrollTarget?.clientHeight || window.innerHeight || 800;
      const rootRectTop = scrollTarget
        ? scrollTarget.getBoundingClientRect().top
        : 0;

      layers.forEach((el) => {
        const speed = parseFloat(el.getAttribute("data-pm-parallax") || "0");
        if (!Number.isFinite(speed) || speed === 0) return;
        const parent = el.parentElement;
        if (!parent) return;
        const rect = parent.getBoundingClientRect();
        const relativeTop = rect.top - rootRectTop;
        if (relativeTop + rect.height < -150 || relativeTop > vh + 150) return;
        // Hero anchor starts at exact 0px offset when scrollTop === 0 so end-of-video frame matches 1:1
        const basis = el.hasAttribute("data-pm-hero-anchor")
          ? relativeTop
          : relativeTop + rect.height / 2 - vh / 2;
        const shift = Math.max(-68, Math.min(68, basis * speed));
        el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
      });
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    scrollTarget?.addEventListener("scroll", schedule, { passive: true });

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      scrollTarget?.removeEventListener("scroll", schedule);
      if (rafId) cancelAnimationFrame(rafId);
      layers.forEach((el) => {
        el.style.transform = "";
      });
    };
  }, [containerRef, enabled, scrollRootRef]);
};

/* =====================================================================
   LIVING HERITAGE ATMOSPHERE: GOLDEN PETALS, MEGA MENDUNG & SWAYING FLORA
   ===================================================================== */

const GOLD_PETAL_CONFIGS = [
  { left: "12%", top: "18%", size: 11, dur: "11s", delay: "0s", rot: 22 },
  { left: "28%", top: "10%", size: 8, dur: "13.5s", delay: "-3.2s", rot: -35 },
  { left: "48%", top: "22%", size: 10, dur: "12.2s", delay: "-6.5s", rot: 40 },
  { left: "68%", top: "14%", size: 9, dur: "14s", delay: "-1.8s", rot: -18 },
  { left: "84%", top: "26%", size: 11, dur: "11.8s", delay: "-8.1s", rot: 30 },
  { left: "36%", top: "44%", size: 8, dur: "12.8s", delay: "-4.7s", rot: -24 },
  { left: "74%", top: "48%", size: 9, dur: "13.2s", delay: "-9.4s", rot: 15 },
];

const FloatingGoldPetals = ({ className = "" }) => (
  <div
    data-pm-petals="true"
    aria-hidden="true"
    className={`pointer-events-none select-none absolute inset-0 overflow-hidden z-20 ${className}`}
  >
    {GOLD_PETAL_CONFIGS.map((p, idx) => (
      <span
        key={idx}
        className="absolute pm-gold-petal"
        style={{
          left: p.left,
          top: p.top,
          width: `${p.size}px`,
          height: `${Math.round(p.size * 0.62)}px`,
          animationDuration: p.dur,
          animationDelay: p.delay,
          transform: `rotate(${p.rot}deg)`,
        }}
      >
        <svg
          viewBox="0 0 24 15"
          fill="none"
          className="w-full h-full"
          aria-hidden="true"
        >
          <path
            d="M2 7.5 C6 1.5 17 1.5 22 7.5 C17 13.5 6 13.5 2 7.5 Z"
            fill="url(#pm-petal-grad)"
            opacity="0.82"
          />
          <defs>
            <linearGradient
              id="pm-petal-grad"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#F3DC9B" />
              <stop offset="55%" stopColor="#CFA658" />
              <stop offset="100%" stopColor="#9E7632" />
            </linearGradient>
          </defs>
        </svg>
      </span>
    ))}
  </div>
);

const MegaMendungCloudSvg = ({ className = "" }) => (
  <svg
    viewBox="0 0 180 68"
    fill="none"
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
  >
    <path
      d="M16 48 C16 36 28 31 38 34 C42 20 58 14 73 20 C83 10 105 11 114 23 C127 19 143 25 146 37 C158 37 167 44 164 52 C152 57 32 57 16 48 Z"
      fill="#EFE5D0"
      fillOpacity="0.65"
      stroke="#B99C6B"
      strokeWidth="1.4"
    />
    <path
      d="M34 45 C36 38 45 36 52 39 C56 29 69 25 79 30 C87 23 102 24 108 32 C118 30 129 34 131 43"
      stroke="#C6AC7E"
      strokeWidth="1.15"
      strokeLinecap="round"
    />
    <path
      d="M54 45 C58 39 68 38 75 42 C82 36 95 37 101 44"
      stroke="#B99C6B"
      strokeWidth="1"
      strokeLinecap="round"
    />
  </svg>
);

const SwayingHeritageFloral = ({
  src,
  className = "",
  side = "left",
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
      rotate: side === "left" ? rotate - 8 : rotate + 8,
      scale: 0.94,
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
      side === "left"
        ? "pm-sway-l"
        : side === "bottom"
          ? "pm-sway-bottom"
          : "pm-sway-r"
    } ${className}`}
  />
);

const KeratonLotusDivider = ({ light = false }) => (
  <div
    className="flex items-center justify-center gap-3 my-3"
    aria-hidden="true"
  >
    <span
      className={`h-px w-14 ${
        light
          ? "bg-gradient-to-r from-transparent to-[#E3C992]/85"
          : "bg-gradient-to-r from-transparent to-[#8F2426]/65"
      }`}
    />
    <svg viewBox="0 0 32 20" fill="none" className="w-6 h-4 shrink-0">
      <path
        d="M16 2 C13 7 12 12 16 17 C20 12 19 7 16 2 Z"
        fill={light ? "#E3C992" : "#8F2426"}
      />
      <path
        d="M15 16 C9 14 6 9 7 5 C11 7 13 11 15 16 Z"
        fill={light ? "#C9AB74" : "#B6965E"}
      />
      <path
        d="M17 16 C23 14 26 9 25 5 C21 7 19 11 17 16 Z"
        fill={light ? "#C9AB74" : "#B6965E"}
      />
    </svg>
    <span
      className={`h-px w-14 ${
        light
          ? "bg-gradient-to-l from-transparent to-[#E3C992]/85"
          : "bg-gradient-to-l from-transparent to-[#8F2426]/65"
      }`}
    />
  </div>
);

const EmvChipSvg = ({ className = "w-10 h-8" }) => (
  <svg viewBox="0 0 48 36" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="pm-chip-grad" x1="0%" y1="0%" x2="100%" y2="100%">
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
      fill="url(#pm-chip-grad)"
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

const BatikCardWavesSvg = () => (
  <svg
    viewBox="0 0 400 190"
    fill="none"
    preserveAspectRatio="none"
    aria-hidden="true"
    className="pointer-events-none select-none absolute inset-0 w-full h-full opacity-28"
  >
    <path
      d="M-20 145 C85 65 215 178 420 55 L420 200 L-20 200 Z"
      fill="rgba(247,242,231,0.12)"
    />
    <path
      d="M-20 110 C110 172 235 45 420 118"
      stroke="rgba(229,210,170,0.34)"
      strokeWidth="1.4"
    />
    <path
      d="M-20 155 C120 88 260 182 420 96"
      stroke="rgba(182,150,94,0.28)"
      strokeWidth="1.2"
    />
  </svg>
);

/* =====================================================================
   MAIN THEME COMPONENT: PendopoMerakTheme ("Pendopo Joglo & Merak Keraton")
   ===================================================================== */
export const PendopoMerakTheme = (props) => {
  const {
    invitation,
    guest,
    isModalView = false,
    defaultOpened = false,
  } = props;
  const d = useInvitationData(props);
  const { scrollRootRef } = useInvitationMotion();
  const formIdPrefix = useId();

  const parallaxRootRef = useRef(null);
  const coverSectionRef = useRef(null);
  const introVideoRef = useRef(null);
  const introDoneRef = useRef(false);
  const timersRef = useRef([]);

  const [rsvpPage, setRsvpPage] = useState(1);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [heroStageHeightPx, setHeroStageHeightPx] = useState(null);

  // Opening Cover -> Opening Video -> Multi-Layer Parallax Hero states
  const [isOpeningTransition, setIsOpeningTransition] = useState(false);
  const [isIntroPlaying, setIsIntroPlaying] = useState(false);
  const [isCoverDismissed, setIsCoverDismissed] = useState(
    Boolean(defaultOpened),
  );
  const [coverExited, setCoverExited] = useState(Boolean(defaultOpened));
  const [isHeroRevealed, setIsHeroRevealed] = useState(Boolean(defaultOpened));
  const [videoFailed, setVideoFailed] = useState(false);

  const introSrc = useMemo(() => {
    if (props?.introVideoUrl !== undefined) return props.introVideoUrl;
    if (d.introVideoUrl === "none") return "";
    return d.introVideoUrl || PENDOPO_OPENING_VIDEO;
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

  // Sync Hero stage height 1:1 with Cover / Preview scroll viewport so object-cover matches pixel-for-pixel
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const measureStage = () => {
      const targetEl = coverSectionRef.current || scrollRootRef?.current;
      if (targetEl && targetEl.clientHeight > 200) {
        setHeroStageHeightPx(targetEl.clientHeight);
      } else if (!scrollRootRef?.current && window.innerHeight > 200) {
        setHeroStageHeightPx(window.innerHeight);
      }
    };
    measureStage();

    let ro = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(measureStage);
      if (coverSectionRef.current) ro.observe(coverSectionRef.current);
      if (scrollRootRef?.current) ro.observe(scrollRootRef.current);
    }
    window.addEventListener("resize", measureStage, { passive: true });

    return () => {
      window.removeEventListener("resize", measureStage);
      ro?.disconnect();
    };
  }, [scrollRootRef, d.isOpened]);

  const scheduleTimer = (fn, ms) => {
    const id = setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  };

  useLayerParallax(
    parallaxRootRef,
    Boolean(d.isOpened || defaultOpened),
    scrollRootRef,
  );

  const finishIntro = () => {
    if (introDoneRef.current) return;
    introDoneRef.current = true;
    setIsHeroRevealed(true);
    setIsCoverDismissed(true);
    scheduleTimer(() => {
      setIsIntroPlaying(false);
      setCoverExited(true);
    }, 820);
  };

  const runCoverFallback = () => {
    scheduleTimer(() => {
      setIsHeroRevealed(true);
      setIsCoverDismissed(true);
    }, 150);
    scheduleTimer(() => {
      introDoneRef.current = true;
      setCoverExited(true);
    }, 950);
  };

  const handleStartOpen = () => {
    if (isOpeningTransition) return;
    setIsOpeningTransition(true);
    d.openInvitation();

    const video = introVideoRef.current;
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const canUseVideo =
      Boolean(introSrc) && !videoFailed && !reduceMotion && video;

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
    if (playPromise && typeof playPromise.catch === "function") {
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
      introSrc === PENDOPO_OPENING_VIDEO
        ? Math.min(INTRO_CROSSFADE_DEFAULT_S, Math.max(1.2, v.duration - 0.35))
        : Math.max(0.6, v.duration - 0.45);
    if (v.currentTime >= crossfadeAt) {
      finishIntro();
    }
  };

  const akadDate = useMemo(
    () => parseDateBreakdown(d.akad?.tanggal),
    [d.akad?.tanggal],
  );
  const resepsiDate = useMemo(
    () => parseDateBreakdown(d.resepsi?.tanggal || d.akad?.tanggal),
    [d.resepsi?.tanggal, d.akad?.tanggal],
  );

  const groomInitial = extractInitial(d.groomShort);
  const brideInitial = extractInitial(d.brideShort);

  const quoteBody = d.kutipanPembuka?.trim()
    ? d.kutipanPembuka
    : DEFAULT_AR_RUM;
  const quoteSource = d.ayatQuote || "Q.S Ar-Rum : 21";

  const storiesToRender = useMemo(() => {
    const raw = invitation?.content_json?.kisah;
    if (Array.isArray(raw) && raw.length > 0) return raw;
    return DEFAULT_PENDOPO_STORIES;
  }, [invitation?.content_json?.kisah]);

  const featuredGalleryCount = (d.gallery || []).length >= 6 ? 3 : 2;
  const featuredGallery = useMemo(
    () => (d.gallery || []).slice(0, featuredGalleryCount),
    [d.gallery, featuredGalleryCount],
  );
  const gridGallery = useMemo(
    () =>
      (d.gallery || []).slice(featuredGalleryCount, featuredGalleryCount + 6),
    [d.gallery, featuredGalleryCount],
  );

  const swatches = useMemo(() => {
    const cols = d.dresscodeColors;
    if (
      !Array.isArray(cols) ||
      cols.length === 0 ||
      (cols.length === 3 && cols[0] === "#fdf9f6" && cols[1] === "#a96d79")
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

  const youtubeEmbed = useMemo(
    () => getYoutubeEmbedUrl(d.preweddingVideoUrl),
    [d.preweddingVideoUrl],
  );
  const activeBgVideoUrl =
    d.backgroundVideoUrl && d.backgroundVideoUrl !== "none"
      ? d.backgroundVideoUrl
      : "";

  const rsvpsPerPage = 6;
  const totalRsvpPages = Math.max(
    1,
    Math.ceil((d.rsvp.list?.length || 0) / rsvpsPerPage),
  );
  const paginatedRsvps = (d.rsvp.list || []).slice(
    (rsvpPage - 1) * rsvpsPerPage,
    rsvpPage * rsvpsPerPage,
  );

  const rawCustomFooter = String(
    invitation?.content_json?.footerText || "",
  ).trim();
  const brandIdentity =
    rawCustomFooter && rawCustomFooter.toUpperCase() !== "SAMSKARA"
      ? rawCustomFooter
      : "SAMSKARA X STORY TAMUVA";

  const handleRsvpSubmit = (e) => {
    setRsvpPage(1);
    d.rsvp.send(e);
  };

  const showCoverLayer = !coverExited && (!d.isOpened || isOpeningTransition);

  return (
    <div
      ref={parallaxRootRef}
      className="relative min-h-screen w-full bg-[#F7F2E7] text-[#2F2A24] overflow-x-hidden selection:bg-[#8F2426]/15 selection:text-[#8F2426]"
      style={{ fontFamily: FONT_BODY }}
      translate="no"
    >
      <style>{`
        @keyframes pm-sway-l {
          0%, 100% { transform: rotate(-1.5deg) translate3d(0, 0, 0); }
          50% { transform: rotate(2.1deg) translate3d(2px, -2px, 0); }
        }
        @keyframes pm-sway-r {
          0%, 100% { transform: rotate(1.5deg) translate3d(0, 0, 0); }
          50% { transform: rotate(-2.1deg) translate3d(-2px, -2px, 0); }
        }
        @keyframes pm-sway-bottom {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(0, -3px, 0) scale(1.012); }
        }
        @keyframes pm-cloud-drift {
          0%, 100% { transform: translate3d(-10px, 0, 0); }
          50% { transform: translate3d(14px, -4px, 0); }
        }
        @keyframes pm-gold-petal-drift {
          0% { transform: translate3d(-8px, -12px, 0) rotate(0deg); opacity: 0; }
          18% { opacity: 0.85; }
          55% { transform: translate3d(16px, 46px, 0) rotate(125deg); opacity: 0.78; }
          85% { opacity: 0.55; }
          100% { transform: translate3d(-6px, 98px, 0) rotate(240deg); opacity: 0; }
        }
        @keyframes pm-wheel-scroll {
          0% { transform: translateY(0); opacity: 1; }
          80% { transform: translateY(9px); opacity: 0; }
          100% { transform: translateY(0); opacity: 0; }
        }
        .pm-ivory-paper {
          background: linear-gradient(180deg, #F8F4EA 0%, #F3ECDD 52%, #F7F1E4 100%);
        }
        .pm-kawung-crimson {
          background-color: #7A1E20;
          background-image:
            radial-gradient(circle at 50% 50%, rgba(211, 181, 126, 0.16) 1.5px, transparent 1.7px),
            radial-gradient(circle at 0% 0%, rgba(211, 181, 126, 0.08) 8px, transparent 8.5px),
            radial-gradient(circle at 100% 0%, rgba(211, 181, 126, 0.08) 8px, transparent 8.5px),
            radial-gradient(circle at 0% 100%, rgba(211, 181, 126, 0.08) 8px, transparent 8.5px),
            radial-gradient(circle at 100% 100%, rgba(211, 181, 126, 0.08) 8px, transparent 8.5px);
          background-size: 32px 32px;
        }
        .pm-focus-ring:focus-visible {
          outline: 2px solid #8F2426;
          outline-offset: 3px;
        }
        @media (prefers-reduced-motion: no-preference) {
          .pm-sway-l { transform-origin: top left; animation: pm-sway-l 7.2s ease-in-out infinite; }
          .pm-sway-r { transform-origin: top right; animation: pm-sway-r 7.6s ease-in-out infinite; }
          .pm-sway-bottom { transform-origin: bottom center; animation: pm-sway-bottom 8.2s ease-in-out infinite; }
          .pm-cloud-drift { animation: pm-cloud-drift 13s ease-in-out infinite; }
          .pm-gold-petal { animation: pm-gold-petal-drift ease-in-out infinite; }
          .pm-wheel-dot { animation: pm-wheel-scroll 1.8s ease-in-out infinite; }
        }
      `}</style>

      {/* =====================================================================
          DESKTOP LEFT SHOWCASE PANEL (calc(100vw - 450px))
         ===================================================================== */}
      {!isModalView && (
        <aside
          aria-label="Showcase Undangan Pendopo Joglo"
          className="fixed inset-y-0 left-0 right-[450px] hidden lg:flex flex-col items-center justify-center overflow-hidden z-10 pm-ivory-paper border-r border-[#B6965E]/35 select-none"
        >
          {/* Top Carved Gold Canopy with Ronce Melati & Crimson Batik Vines */}
          <img
            src={PM_ASSETS.bingkaiAtasRonce}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute top-0 inset-x-0 w-full max-h-[42%] object-cover object-top opacity-95 z-20"
          />

          {/* Drifting Mega Mendung Batik Clouds */}
          <MegaMendungCloudSvg className="absolute top-[16%] left-[12%] w-40 opacity-75 pm-cloud-drift z-10" />
          <MegaMendungCloudSvg className="absolute top-[20%] right-[14%] w-36 opacity-70 pm-cloud-drift z-10" />

          {/* Architectural Pendopo Joglo & Gunungan Backdrop */}
          <img
            src={PM_ASSETS.pendopoJogloTengah}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute top-[24%] left-1/2 -translate-x-1/2 w-[74%] max-w-[680px] object-contain opacity-38 z-10"
          />

          {/* Bottom Symmetrical Peacock, Gunungan & White Lotus Garden */}
          <img
            src={PM_ASSETS.tamanBawahMerak}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 inset-x-0 w-full max-h-[45%] object-contain object-bottom opacity-95 z-20 pm-sway-bottom"
          />

          <FloatingGoldPetals />

          {/* Centered Royal Keraton Editorial Lockup */}
          <div className="relative z-30 flex flex-col items-center text-center px-10 max-w-[640px] -mt-8">
            <div
              className="px-12 py-9 rounded-full"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(247,242,231,0.94) 0%, rgba(247,242,231,0.74) 58%, transparent 86%)",
              }}
            >
              <p
                className="text-[36px] text-[#5C5144] leading-[1.2]"
                style={{ fontFamily: FONT_SCRIPT }}
              >
                {d.coverSubtitle || "The Wedding Of"}
              </p>

              <h2
                className="text-[44px] xl:text-[54px] font-semibold uppercase tracking-[0.06em] text-[#8F2426] leading-[1.1] mt-1 drop-shadow-[0_2px_10px_rgba(255,255,255,0.9)]"
                style={{ fontFamily: FONT_DISPLAY }}
              >
                {d.showSecondPerson !== false
                  ? `${d.groomShort} & ${d.brideShort}`
                  : d.groomShort}
              </h2>

              <KeratonLotusDivider />

              <p
                className="text-xs uppercase tracking-[0.26em] text-[#4E6B56] font-bold"
                style={{ fontFamily: FONT_SANS }}
              >
                {d.akad?.tanggal}
              </p>

              <div className="mt-5 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FAF6EC]/90 border border-[#B6965E]/55 text-[10px] uppercase tracking-[0.2em] text-[#8F2426] shadow-xs whitespace-nowrap">
                <span>{brandIdentity} • Heritage Joglo Edition</span>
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
          isModalView ? "max-w-[450px] mx-auto" : "lg:ml-auto lg:w-[450px]"
        } min-h-screen pm-ivory-paper overflow-hidden shadow-[0_0_65px_rgba(78,42,28,0.22)]`}
      >
        {/* ===================================================================
            OPENING GEBYOK ENVELOPE COVER & OPENING VIDEO OVERLAY (#sec-cover)
           =================================================================== */}
        {showCoverLayer && (
          <section
            ref={coverSectionRef}
            aria-label="Sampul Undangan Gebyok Keraton"
            className={`fixed inset-y-0 ${
              isModalView
                ? "left-1/2 -translate-x-1/2 w-full max-w-[450px]"
                : "left-0 right-0 lg:left-auto lg:right-0 lg:w-[450px]"
            } z-50 flex flex-col items-center justify-between text-center px-5 py-7 pm-ivory-paper overflow-hidden transition-opacity duration-[780ms] ease-out select-none ${
              isCoverDismissed ? "opacity-0 pointer-events-none" : "opacity-100"
            }`}
          >
            {/* Opening Video Layer (Starts from exact closed Gebyok envelope frame at t=0) */}
            {introSrc && !videoFailed && (
              <video
                ref={introVideoRef}
                src={introSrc}
                poster={PM_ASSETS.amplopTertutup}
                width={720}
                height={1280}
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
                className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-300 ${
                  isIntroPlaying
                    ? "z-40 opacity-100"
                    : "z-0 opacity-0 pointer-events-none"
                }`}
              />
            )}

            {/* Skip Intro Video Pill while opening video is playing */}
            {isIntroPlaying && !isCoverDismissed && (
              <button
                type="button"
                onClick={finishIntro}
                className="pm-focus-ring absolute top-5 right-4 z-50 inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#8F2426]/85 hover:bg-[#8F2426] text-[#FAF6EC] border border-[#D3B57E]/70 text-[11px] font-semibold backdrop-blur-xs shadow-md cursor-pointer transition"
                style={{ fontFamily: FONT_SANS }}
              >
                <span>Lewati</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Closed Gebyok Envelope Frame (Pixel-aligned with t=0.0s of opening video) */}
            <div
              className={`absolute inset-0 z-10 pointer-events-none transition-opacity duration-300 ${
                isIntroPlaying ? "opacity-0" : "opacity-100"
              }`}
            >
              <img
                src={PM_ASSETS.amplopTertutup}
                alt=""
                aria-hidden="true"
                className="w-full h-full object-cover object-center"
              />
              <FloatingGoldPetals />
            </div>

            {/* Cover Content Positioned Harmoniously onto the Closed Royal Gebyok Envelope */}
            <div
              className={`relative z-20 flex flex-col items-center justify-between w-full h-full max-w-[332px] pt-[29%] pb-3 transition-all duration-400 ${
                isOpeningTransition
                  ? "opacity-0 scale-95 pointer-events-none"
                  : "opacity-100 scale-100"
              }`}
            >
              {/* Upper-Mid Ivory Arch Window: Title & Couple Names */}
              <div
                className="px-5 py-2.5 rounded-3xl"
                style={{
                  background:
                    "radial-gradient(ellipse at center, rgba(247,242,231,0.92) 0%, rgba(247,242,231,0.68) 68%, transparent 100%)",
                }}
              >
                <p
                  className="text-[27px] text-[#5C5144] leading-[1.15]"
                  style={{ fontFamily: FONT_SCRIPT }}
                >
                  {d.coverSubtitle || "The Wedding Of"}
                </p>
                <h1
                  className="text-[26px] sm:text-[28px] font-semibold uppercase tracking-[0.06em] text-[#8F2426] leading-tight mt-0.5 drop-shadow-[0_1px_6px_rgba(255,255,255,0.95)]"
                  style={{ fontFamily: FONT_DISPLAY }}
                >
                  {d.showSecondPerson !== false
                    ? `${d.groomShort} & ${d.brideShort}`
                    : d.groomShort}
                </h1>
              </div>

              {/* Center Medallion Monogram Seal (Aligned inside the envelope's circular seal) */}
              <div
                aria-hidden="true"
                className="my-auto flex items-center justify-center w-24 h-24 rounded-full"
              >
                {d.showSecondPerson !== false ? (
                  <div className="flex items-center justify-center gap-1 text-[#8F2426] drop-shadow-[0_1px_4px_rgba(255,255,255,0.9)]">
                    <span
                      className="text-[28px] font-semibold -mt-2"
                      style={{ fontFamily: FONT_DISPLAY }}
                    >
                      {groomInitial}
                    </span>
                    <span
                      className="text-[22px] text-[#B6965E]"
                      style={{ fontFamily: FONT_SCRIPT }}
                    >
                      &amp;
                    </span>
                    <span
                      className="text-[28px] font-semibold mt-2"
                      style={{ fontFamily: FONT_DISPLAY }}
                    >
                      {brideInitial}
                    </span>
                  </div>
                ) : (
                  <span
                    className="text-[32px] font-semibold text-[#8F2426]"
                    style={{ fontFamily: FONT_DISPLAY }}
                  >
                    {groomInitial}
                  </span>
                )}
              </div>

              {/* Lower Parchment Glass Guest Plaque & Buka Undangan CTA */}
              <div className="w-full rounded-[24px] bg-[#FAF6EC]/90 backdrop-blur-xs border border-[#B6965E]/65 px-5 py-3.5 shadow-[0_12px_30px_rgba(62,38,22,0.16)]">
                <div className="space-y-0.5 text-[#2F2A24]">
                  <p className="text-[13px] leading-snug text-[#5C5144]">
                    Kepada Yth. Bapak/Ibu/Saudara/i
                  </p>
                  <p
                    className="text-[18px] font-bold leading-snug text-[#2F2A24]"
                    style={{ fontFamily: FONT_SERIF_HEAD }}
                  >
                    {d.guestName}
                  </p>
                  {d.isVip && (
                    <span
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest bg-[#8F2426]/10 border border-[#8F2426]/30 text-[#8F2426]"
                      style={{ fontFamily: FONT_SANS }}
                    >
                      <Sparkles className="w-2.5 h-2.5" /> {d.guestCategory}
                    </span>
                  )}
                  <p className="text-[10.5px] italic text-[#5C5144]/85">
                    {d.coverFootnote}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleStartOpen}
                  className="pm-focus-ring mt-3 inline-flex items-center justify-center gap-2 px-7 py-2.5 rounded-full text-[14px] font-semibold text-[#FAF6EC] border border-[#E5D2AA]/75 shadow-[0_10px_24px_rgba(143,36,38,0.32)] transition-transform duration-300 hover:scale-[0.98] active:scale-95 cursor-pointer"
                  style={{
                    backgroundImage:
                      "linear-gradient(80deg, #A93837 0%, #7A1E20 100%)",
                    fontFamily: FONT_SANS,
                  }}
                >
                  <MailOpen className="w-4 h-4 text-[#F3DC9B]" />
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
              SECTION 1: HERO SEAMLESS MATCH TO 7S OPENING VIDEO FINAL FRAME
             ----------------------------------------------------------------- */}
          <MotionSection name="hero">
            <section
              data-pm-hero-stage="true"
              style={
                heroStageHeightPx
                  ? { height: `${heroStageHeightPx}px` }
                  : undefined
              }
              className="relative h-dvh min-h-[580px] w-full flex flex-col items-center justify-center px-6 pt-[12%] pb-[10%] pm-ivory-paper overflow-hidden select-none"
            >
              {/* Exact Final Frame of 7.0s Opening Video (1:1 object-cover & scale-100 for zero-jump seam) */}
              <img
                src={PM_ASSETS.pendopoPenuh}
                alt=""
                aria-hidden="true"
                data-pm-hero-anchor="true"
                data-pm-parallax="-0.08"
                className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center z-[1]"
              />

              {activeBgVideoUrl && (
                <video
                  src={activeBgVideoUrl}
                  width={720}
                  height={1280}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="absolute inset-0 w-full h-full object-cover opacity-22 pointer-events-none z-[2]"
                />
              )}

              {/* Subtle Drifting Mega Mendung Clouds in Upper Ivory Sky */}
              <div
                aria-hidden="true"
                data-pm-hero-anchor="true"
                data-pm-parallax="-0.12"
                className="pointer-events-none absolute inset-x-0 top-[14%] h-24 z-[3]"
              >
                <MegaMendungCloudSvg className="absolute left-5 top-1 w-24 opacity-45 pm-cloud-drift" />
              </div>

              {/* Continuing Golden Petals matching the Video's Drifting Petals */}
              <FloatingGoldPetals className="z-[12]" />

              {/* Center / Slightly Lower-Center Hero Couple Typographic Lockup (No Hero Photo) */}
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 16 }}
                animate={
                  isHeroRevealed
                    ? { opacity: 1, scale: 1, y: 0 }
                    : { opacity: 0, scale: 0.94, y: 16 }
                }
                transition={{
                  duration: 0.95,
                  delay: 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                data-pm-hero-anchor="true"
                data-pm-parallax="-0.16"
                className="relative z-[18] mt-6 w-full max-w-[316px] text-center"
              >
                <div
                  className="px-6 py-8 rounded-[140px]"
                  style={{
                    background:
                      "radial-gradient(ellipse at center, rgba(248,244,234,0.92) 0%, rgba(248,244,234,0.74) 58%, rgba(248,244,234,0.28) 82%, transparent 98%)",
                  }}
                >
                  <p
                    className="text-[30px] text-[#5C5144] leading-[1.2] mb-2 drop-shadow-[0_1px_6px_rgba(255,255,255,0.95)]"
                    style={{ fontFamily: FONT_SCRIPT }}
                  >
                    {d.coverSubtitle || "The Wedding Of"}
                  </p>

                  {d.showSecondPerson !== false ? (
                    <h2
                      className="text-[40px] sm:text-[44px] font-semibold uppercase text-[#8F2426] leading-[1.12] tracking-[0.05em] drop-shadow-[0_2px_10px_rgba(255,255,255,0.95)]"
                      style={{ fontFamily: FONT_DISPLAY }}
                    >
                      <span className="block">{d.groomShort}</span>
                      <span
                        className="block text-[40px] font-normal lowercase my-0.5 text-[#B6965E]"
                        style={{ fontFamily: FONT_SCRIPT }}
                      >
                        &amp;
                      </span>
                      <span className="block">{d.brideShort}</span>
                    </h2>
                  ) : (
                    <h2
                      className="text-[40px] font-semibold uppercase text-[#8F2426] leading-[1.15] drop-shadow-[0_2px_10px_rgba(255,255,255,0.95)]"
                      style={{ fontFamily: FONT_DISPLAY }}
                    >
                      {d.groomShort}
                    </h2>
                  )}

                  <KeratonLotusDivider />

                  <p
                    className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#4E6B56]"
                    style={{ fontFamily: FONT_SANS }}
                  >
                    {d.akad?.tanggal}
                  </p>

                  {/* Scroll Indicator & QR Check-In below Couple Names */}
                  <div
                    aria-hidden="true"
                    className="mt-6 mx-auto w-5 h-8 rounded-full border-[1.5px] border-[#8F2426]/70 bg-[#FAF6EC]/80 flex justify-center pt-1 shadow-xs"
                  >
                    <span className="w-1 h-1.5 rounded-full bg-[#8F2426] pm-wheel-dot" />
                  </div>

                  {d.showQr && d.qrValue && (
                    <div className="mt-3.5 flex justify-center">
                      <button
                        type="button"
                        onClick={() => setQrModalOpen(true)}
                        className="pm-focus-ring inline-flex items-center justify-center gap-1.5 rounded-full px-4.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#FAF6EC] border border-[#E5D2AA]/75 shadow-[0_8px_20px_rgba(143,36,38,0.26)] transition-transform duration-300 hover:scale-95 active:scale-90 cursor-pointer"
                        style={{
                          backgroundImage:
                            "linear-gradient(80deg, #A93837 0%, #7A1E20 100%)",
                          fontFamily: FONT_SANS,
                        }}
                      >
                        <QrCode className="w-3.5 h-3.5 text-[#F3DC9B]" />
                        <span>QR Check-In</span>
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            </section>
          </MotionSection>

          {/* -----------------------------------------------------------------
              SECTION 2: ROYAL GEBYOK DOME PORTRAIT + MONOGRAM + AR-RUM 21
             ----------------------------------------------------------------- */}
          <MotionSection name="hero">
            <section className="relative px-6 py-13 pm-kawung-crimson overflow-hidden">
              <Reveal
                variant="fade-up"
                className="relative z-10 max-w-[392px] mx-auto"
              >
                <div className="p-1.5 rounded-t-[200px] rounded-b-[26px] border border-[#D3B57E]/75 shadow-[0_22px_50px_rgba(35,8,8,0.45)]">
                  <div className="rounded-t-[194px] rounded-b-[22px] overflow-hidden pm-ivory-paper border-2 border-[#8F2426]/45 relative">
                    {/* Top Arch Couple Portrait */}
                    <div className="relative aspect-[3/3.35] w-full overflow-hidden border-b-2 border-[#B6965E]/70">
                      <img
                        src={d.photoCover}
                        alt={d.displayTitle}
                        data-pm-parallax="-0.07"
                        className="w-full h-full object-cover object-center scale-[1.06]"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-16 pointer-events-none"
                        style={{
                          background:
                            "linear-gradient(180deg, transparent 0%, rgba(247, 242, 231, 0.95) 100%)",
                        }}
                      />
                    </div>

                    {/* Staggered Keraton Monogram & Sacred Verse */}
                    <div className="relative px-6 pt-5 pb-16 text-center">
                      {d.showSecondPerson !== false ? (
                        <div className="relative flex items-center justify-center gap-3 mb-4">
                          <span
                            className="-mt-4 text-[62px] font-semibold text-[#8F2426] leading-none"
                            style={{ fontFamily: FONT_DISPLAY }}
                          >
                            {groomInitial}
                          </span>
                          <span
                            className="text-[40px] text-[#B6965E]"
                            style={{ fontFamily: FONT_SCRIPT }}
                          >
                            &amp;
                          </span>
                          <span
                            className="mt-5 text-[62px] font-semibold text-[#8F2426] leading-none"
                            style={{ fontFamily: FONT_DISPLAY }}
                          >
                            {brideInitial}
                          </span>
                        </div>
                      ) : (
                        <div
                          className="text-[58px] font-semibold text-[#8F2426] leading-none mb-4"
                          style={{ fontFamily: FONT_DISPLAY }}
                        >
                          {groomInitial}
                        </div>
                      )}

                      <p className="text-[15px] italic leading-[1.65] text-[#2F2A24] relative z-10">
                        {quoteBody}
                      </p>

                      <KeratonLotusDivider />

                      <p
                        className="text-[13px] font-bold uppercase tracking-[0.18em] text-[#8F2426] relative z-10"
                        style={{ fontFamily: FONT_SANS }}
                      >
                        {quoteSource}
                      </p>

                      {/* Swaying Jasmine, Ronce Melati & Pink Lupine Corner Sprigs */}
                      <SwayingHeritageFloral
                        src={PM_ASSETS.ornamenBungaSudut}
                        side="left"
                        className="absolute -bottom-5 -left-6 w-32 opacity-92"
                      />
                      <SwayingHeritageFloral
                        src={PM_ASSETS.ornamenBungaSudut}
                        side="right"
                        flipX
                        className="absolute -bottom-5 -right-6 w-32 opacity-92"
                      />
                    </div>
                  </div>
                </div>
              </Reveal>
            </section>
          </MotionSection>

          {/* -----------------------------------------------------------------
              SECTION 3: MEMPELAI PRIA & WANITA (KERATON OVAL PARCHMENT)
             ----------------------------------------------------------------- */}
          <MotionSection name="couple">
            <section className="relative px-4 py-14 pm-ivory-paper overflow-hidden">
              <img
                src={PM_ASSETS.latarOvalKeraton}
                alt=""
                aria-hidden="true"
                data-pm-parallax="-0.07"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-90 scale-[1.05]"
              />

              <div className="relative z-10 max-w-[400px] mx-auto p-1.5 rounded-[195px] border border-[#B6965E]/80 shadow-[0_14px_38px_rgba(92,54,32,0.13)]">
                <div className="rounded-[190px] border-[3px] border-[#8F2426]/85 bg-[#FAF6EC]/90 px-6 py-16 text-center relative overflow-hidden">
                  <Reveal variant="fade-up" className="space-y-2.5 mb-9">
                    <h2
                      className="text-[34px] font-medium text-[#8F2426] leading-[1.2]"
                      style={{ fontFamily: FONT_SCRIPT }}
                    >
                      {d.showSecondPerson !== false
                        ? "Mempelai Pria & Wanita"
                        : d.person1Role || "Profil Utama"}
                    </h2>
                    <p
                      className="text-[13px] font-bold text-[#4E6B56]"
                      style={{ fontFamily: FONT_SANS }}
                    >
                      Assalamu’alaikum Warahmatullahi Wabarakatuh
                    </p>
                    <p className="text-[14.5px] leading-[1.6] text-[#2F2A24] max-w-[300px] mx-auto">
                      {d.eventType === "wedding" &&
                      (!d.openingGreeting ||
                        d.openingGreeting.includes(
                          "Dengan penuh rasa syukur dan bahagia",
                        ))
                        ? "Maha Suci Allah yang telah menciptakan makhluk-Nya berpasang-pasangan. Ya Allah, perkenankanlah kami merangkai kasih sayang yang Kau ciptakan dalam ikatan pernikahan."
                        : d.openingGreeting}
                    </p>
                  </Reveal>

                  {/* Groom Profile */}
                  <Reveal
                    variant="fade-right"
                    className="relative flex flex-col items-center"
                  >
                    <div className="relative w-[192px] h-[252px] mb-4">
                      <SwayingHeritageFloral
                        src={PM_ASSETS.ornamenBungaSudut}
                        side="right"
                        className="absolute -top-7 -right-8 w-24 h-24 z-20 opacity-95"
                      />
                      <SwayingHeritageFloral
                        src={PM_ASSETS.ornamenBungaSudut}
                        side="left"
                        flipX
                        className="absolute -bottom-6 -left-8 w-24 h-24 z-20 opacity-95"
                      />
                      <div className="w-full h-full rounded-[105px] p-1 border-2 border-[#B6965E] bg-[#FAF6EC] shadow-lg relative z-10">
                        <div className="w-full h-full rounded-[100px] overflow-hidden border-2 border-[#8F2426]">
                          <img
                            src={d.photoGroom}
                            alt={d.groom}
                            loading="lazy"
                            className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-105"
                          />
                        </div>
                      </div>
                    </div>

                    <p
                      className="text-[36px] text-[#8F2426] leading-none mt-1"
                      style={{ fontFamily: FONT_SCRIPT }}
                    >
                      {d.groomShort}
                    </p>
                    <h3
                      className="text-[23px] font-semibold text-[#2F2A24] leading-snug mt-1"
                      style={{ fontFamily: FONT_SERIF_HEAD }}
                    >
                      {d.groom}
                    </h3>
                    {(d.showSecondPerson !== false ||
                      d.person1Subline ||
                      d.groomFather ||
                      d.groomMother) && (
                      <p className="text-[14px] leading-[1.55] text-[#5C5144] mt-1">
                        {d.showSecondPerson !== false ? (
                          <span className="font-bold text-[#4E6B56] block">
                            {d.groomChildOrder || "Putra Pertama"} dari
                          </span>
                        ) : (
                          d.person1Subline && (
                            <span className="font-bold text-[#4E6B56] block">
                              {d.person1Subline}
                            </span>
                          )
                        )}
                        {(d.groomFather || d.groomMother) && (
                          <span>
                            {d.groomFather}
                            {d.groomFather && d.groomMother ? " & " : ""}
                            {d.groomMother}
                          </span>
                        )}
                      </p>
                    )}
                    {d.groomInstagram && (
                      <a
                        href={`https://instagram.com/${d.groomInstagram.replace(/^@/, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pm-focus-ring mt-3 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[11.5px] text-[#FAF6EC] border border-[#D3B57E]/60 shadow-xs hover:scale-95 transition-transform"
                        style={{
                          backgroundImage:
                            "linear-gradient(80deg, #A93837 0%, #7A1E20 100%)",
                          fontFamily: FONT_SANS,
                        }}
                      >
                        <span className="font-semibold">
                          @{d.groomInstagram.replace(/^@/, "")}
                        </span>
                      </a>
                    )}
                  </Reveal>

                  {/* Bride Profile */}
                  {d.showSecondPerson !== false && (
                    <>
                      <Reveal
                        variant="zoom-in"
                        className="my-8 flex items-center justify-center"
                      >
                        <div className="flex items-center gap-3">
                          <span className="h-px w-11 bg-[#B6965E]" />
                          <span
                            className="text-[42px] text-[#8F2426] leading-none"
                            style={{ fontFamily: FONT_SCRIPT }}
                          >
                            &amp;
                          </span>
                          <span className="h-px w-11 bg-[#B6965E]" />
                        </div>
                      </Reveal>

                      <Reveal
                        variant="fade-left"
                        className="relative flex flex-col items-center"
                      >
                        <div className="relative w-[192px] h-[252px] mb-4">
                          <SwayingHeritageFloral
                            src={PM_ASSETS.ornamenBungaSudut}
                            side="right"
                            className="absolute -top-7 -right-8 w-24 h-24 z-20 opacity-95"
                          />
                          <SwayingHeritageFloral
                            src={PM_ASSETS.ornamenBungaSudut}
                            side="left"
                            flipX
                            className="absolute -bottom-6 -left-8 w-24 h-24 z-20 opacity-95"
                          />
                          <div className="w-full h-full rounded-[105px] p-1 border-2 border-[#B6965E] bg-[#FAF6EC] shadow-lg relative z-10">
                            <div className="w-full h-full rounded-[100px] overflow-hidden border-2 border-[#8F2426]">
                              <img
                                src={d.photoBride}
                                alt={d.bride}
                                loading="lazy"
                                className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-105"
                              />
                            </div>
                          </div>
                        </div>

                        <p
                          className="text-[36px] text-[#8F2426] leading-none mt-1"
                          style={{ fontFamily: FONT_SCRIPT }}
                        >
                          {d.brideShort}
                        </p>
                        <h3
                          className="text-[23px] font-semibold text-[#2F2A24] leading-snug mt-1"
                          style={{ fontFamily: FONT_SERIF_HEAD }}
                        >
                          {d.bride}
                        </h3>
                        <p className="text-[14px] leading-[1.55] text-[#5C5144] mt-1">
                          <span className="font-bold text-[#4E6B56] block">
                            {d.brideChildOrder || "Putri Pertama"} dari
                          </span>
                          <span>
                            {d.brideFather} &amp; {d.brideMother}
                          </span>
                        </p>
                        {d.brideInstagram && (
                          <a
                            href={`https://instagram.com/${d.brideInstagram.replace(/^@/, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="pm-focus-ring mt-3 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[11.5px] text-[#FAF6EC] border border-[#D3B57E]/60 shadow-xs hover:scale-95 transition-transform"
                            style={{
                              backgroundImage:
                                "linear-gradient(80deg, #A93837 0%, #7A1E20 100%)",
                              fontFamily: FONT_SANS,
                            }}
                          >
                            <span className="font-semibold">
                              @{d.brideInstagram.replace(/^@/, "")}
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
              SECTION 4: SAVE THE DATE COUNTDOWN + AKAD & RESEPSI PENDOPO CARDS
             ----------------------------------------------------------------- */}
          <MotionSection name="events">
            <section className="relative pm-kawung-crimson overflow-hidden pb-14">
              {/* Countdown Banner */}
              <div className="relative pt-14 pb-10 px-6 text-center overflow-hidden">
                <div className="absolute inset-0 z-0 pointer-events-none">
                  <img
                    src={d.gallery?.[0] || d.photoCover}
                    alt=""
                    aria-hidden="true"
                    data-pm-parallax="-0.09"
                    className="w-full h-full object-cover sepia-[0.25] opacity-30 scale-[1.08]"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(46,11,12,0.52) 0%, rgba(122,30,32,0.92) 70%, #7A1E20 100%)",
                    }}
                  />
                </div>

                <Reveal
                  variant="fade-up"
                  className="relative z-10 max-w-[364px] mx-auto"
                >
                  <h2
                    className="text-[36px] text-[#FAF6EC] leading-tight mb-2"
                    style={{ fontFamily: FONT_SCRIPT }}
                  >
                    {d.countdownTitle &&
                    d.countdownTitle !== "Menuju Hari Bahagia Kami"
                      ? d.countdownTitle
                      : "Menuju Hari Bahagia"}
                  </h2>
                  <KeratonLotusDivider light />

                  {d.showCountdown !== false && (
                    <div className="grid grid-cols-4 gap-2.5 mt-4">
                      {[
                        { label: "Hari", val: d.timeLeft.days },
                        { label: "Jam", val: d.timeLeft.hours },
                        { label: "Menit", val: d.timeLeft.minutes },
                        { label: "Detik", val: d.timeLeft.seconds },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="rounded-[12px] border border-[#E5D2AA]/70 bg-[#FAF6EC]/12 backdrop-blur-xs py-2.5 px-1 text-[#FAF6EC]"
                        >
                          <div
                            className="text-[24px] font-bold leading-none tabular-nums text-[#F3DC9B]"
                            style={{ fontFamily: FONT_DISPLAY }}
                          >
                            {String(item.val ?? 0).padStart(2, "0")}
                          </div>
                          <div
                            className="text-[11px] uppercase tracking-wider text-[#FAF6EC]/90 mt-1"
                            style={{ fontFamily: FONT_SANS }}
                          >
                            {item.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-6">
                    <a
                      href={d.googleCalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pm-focus-ring inline-flex items-center gap-2 rounded-full bg-[#FAF6EC] hover:bg-[#F3DC9B] text-[#8F2426] text-[13px] font-bold px-6 py-2.5 shadow-lg transition hover:scale-95"
                      style={{ fontFamily: FONT_SANS }}
                    >
                      <Calendar className="w-4 h-4" />
                      <span>Simpan Tanggal</span>
                    </a>
                  </div>
                </Reveal>
              </div>

              {/* Event Cards Stack with Pendopo Canopy & Corner Florals */}
              <div className="relative z-10 px-5 space-y-7 max-w-[404px] mx-auto">
                {[
                  {
                    ev: d.akad,
                    parts: akadDate,
                    defaultTitle:
                      d.eventType === "wedding" ? "AKAD NIKAH" : "ACARA UTAMA",
                    showMap: Boolean(d.akad?.mapUrl),
                  },
                  ...(d.showSecondEvent !== false
                    ? [
                        {
                          ev: d.resepsi,
                          parts: resepsiDate,
                          defaultTitle: "RESEPSI PERNIKAHAN",
                          showMap: Boolean(
                            d.resepsi?.mapUrl &&
                            d.resepsi?.mapUrl !== d.akad?.mapUrl,
                          ),
                        },
                      ]
                    : []),
                ].map(({ ev, parts, defaultTitle, showMap }, idx) => (
                  <Reveal
                    key={idx}
                    variant={idx % 2 === 0 ? "fade-right" : "fade-left"}
                    className="relative rounded-[24px] pm-ivory-paper border-2 border-[#D3B57E] shadow-[0_16px_36px_rgba(32,8,8,0.36)] px-6 pt-14 pb-11 text-center overflow-hidden"
                  >
                    {/* Top Carved Gold Ronce Canopy Header inside Card */}
                    <img
                      src={PM_ASSETS.bingkaiAtasRonce}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 inset-x-0 w-full object-contain object-top opacity-75"
                    />
                    {/* Faint Pendopo Watermark */}
                    <img
                      src={PM_ASSETS.pendopoJogloTengah}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 w-[78%] object-contain opacity-12"
                    />
                    <SwayingHeritageFloral
                      src={PM_ASSETS.ornamenBungaSudut}
                      side="left"
                      className="absolute -bottom-5 -left-5 w-24 opacity-90"
                    />
                    <SwayingHeritageFloral
                      src={PM_ASSETS.ornamenBungaSudut}
                      side="right"
                      flipX
                      className="absolute -bottom-5 -right-5 w-24 opacity-90"
                    />

                    <div className="relative z-10 px-2">
                      <h3
                        className="text-[22px] font-bold uppercase tracking-[0.08em] text-[#8F2426]"
                        style={{ fontFamily: FONT_DISPLAY }}
                      >
                        {ev?.judul || defaultTitle}
                      </h3>

                      <KeratonLotusDivider />

                      <p
                        className="text-[38px] text-[#4E6B56] leading-none mt-1"
                        style={{ fontFamily: FONT_SCRIPT }}
                      >
                        {parts.dayName}
                      </p>
                      <p
                        className="text-[56px] font-bold text-[#8F2426] leading-[1.06]"
                        style={{ fontFamily: FONT_DISPLAY }}
                      >
                        {parts.dayNum}
                      </p>
                      <p
                        className="text-[17px] font-semibold uppercase tracking-[0.12em] text-[#2F2A24]"
                        style={{ fontFamily: FONT_DISPLAY }}
                      >
                        {parts.monthYear}
                      </p>

                      <div className="mt-3 inline-flex items-center justify-center gap-2 px-4 py-1 rounded-full bg-[#8F2426]/8 border border-[#B6965E]/45 text-[#2F2A24]">
                        <Clock className="w-3.5 h-3.5 text-[#8F2426]" />
                        <span
                          className="text-[13px] font-semibold"
                          style={{ fontFamily: FONT_SANS }}
                        >
                          {ev?.waktu}
                        </span>
                      </div>

                      <div className="mt-5 space-y-1">
                        <p
                          className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#4E6B56]"
                          style={{ fontFamily: FONT_SANS }}
                        >
                          Bertempat Di
                        </p>
                        <p
                          className="text-[17px] font-bold text-[#8F2426]"
                          style={{ fontFamily: FONT_SERIF_HEAD }}
                        >
                          {ev?.lokasi}
                        </p>
                        {ev?.alamat && (
                          <p className="text-[14px] leading-[1.55] text-[#5C5144] max-w-[265px] mx-auto">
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
                            className="pm-focus-ring inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-[12.5px] font-semibold text-[#FAF6EC] border border-[#E5D2AA]/70 shadow-md hover:scale-95 transition-transform"
                            style={{
                              backgroundImage:
                                "linear-gradient(80deg, #A93837 0%, #7A1E20 100%)",
                              fontFamily: FONT_SANS,
                            }}
                          >
                            <MapPin className="w-3.5 h-3.5 text-[#F3DC9B]" />
                            <span>Petunjuk Lokasi</span>
                          </a>
                        </div>
                      )}
                    </div>
                  </Reveal>
                ))}

                {/* Optional Seat Plan Card */}
                {d.seatPlanImage && (
                  <Reveal
                    variant="fade-up"
                    className="rounded-[22px] pm-ivory-paper border-2 border-[#D3B57E] p-6 text-center space-y-3 shadow-lg"
                  >
                    <h3
                      className="text-[20px] font-bold uppercase text-[#8F2426]"
                      style={{ fontFamily: FONT_DISPLAY }}
                    >
                      {d.seatPlanTitle || "Denah Tempat Duduk"}
                    </h3>
                    <p className="text-[13.5px] text-[#5C5144]">
                      {d.seatPlanCaption}
                    </p>
                    <img
                      src={d.seatPlanImage}
                      alt={d.seatPlanTitle || "Denah Tempat Duduk"}
                      loading="lazy"
                      className="w-full rounded-xl border border-[#B6965E]/40 object-contain max-h-80 mx-auto"
                    />
                  </Reveal>
                )}
              </div>
            </section>
          </MotionSection>

          {/* -----------------------------------------------------------------
              SECTION 5: DRESSCODE PALETTE CARD
             ----------------------------------------------------------------- */}
          {d.showDresscode && (
            <MotionSection name="events">
              <section className="relative px-5 py-12 pm-ivory-paper overflow-hidden">
                <img
                  src={PM_ASSETS.latarOvalKeraton}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-75"
                />

                <Reveal
                  variant="zoom-in"
                  className="relative z-10 max-w-[392px] mx-auto"
                >
                  <div className="p-1.5 rounded-[24px] border border-[#B6965E]">
                    <div className="rounded-[20px] border-2 border-[#8F2426]/80 bg-[#FAF6EC]/94 px-6 py-8 text-center shadow-[0_10px_28px_rgba(92,54,32,0.12)]">
                      <h2
                        className="text-[32px] text-[#8F2426] leading-tight"
                        style={{ fontFamily: FONT_SCRIPT }}
                      >
                        {d.dresscodeTitle || "Dresscode"}
                      </h2>
                      <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#2F2A24]">
                        {d.dresscodeText ||
                          "Dengan penuh hormat kami menganjurkan para tamu undangan mengenakan busana bernuansa warna berikut."}
                      </p>

                      <div className="mt-6 flex items-center justify-center gap-4 flex-wrap">
                        {swatches.map((hex, i) => (
                          <span
                            key={i}
                            className="w-11 h-11 rounded-full border-2 border-[#B6965E] shadow-[0_3px_10px_rgba(0,0,0,0.15)] transition-transform duration-300 hover:scale-110"
                            style={{ backgroundColor: hex }}
                            aria-label={`Warna dresscode ${hex}`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </Reveal>
              </section>
            </MotionSection>
          )}

          {/* -----------------------------------------------------------------
              SECTION 6: KISAH CINTA (KERATON VERTICAL TIMELINE)
             ----------------------------------------------------------------- */}
          {d.showLoveStory !== false && storiesToRender.length > 0 && (
            <MotionSection name="stories">
              <section className="relative px-5 py-14 pm-kawung-crimson overflow-hidden">
                <Reveal variant="fade-up" className="text-center mb-9">
                  <h2
                    className="text-[36px] text-[#FAF6EC] leading-tight"
                    style={{ fontFamily: FONT_SCRIPT }}
                  >
                    {d.storiesTitle && d.storiesTitle !== "OUR STORIES"
                      ? d.storiesTitle
                      : "Kisah Cinta Kami"}
                  </h2>
                  <KeratonLotusDivider light />
                </Reveal>

                <div className="relative max-w-[396px] mx-auto pl-11 space-y-7">
                  <div
                    aria-hidden="true"
                    className="absolute left-[14px] top-4 bottom-4 w-[2px] bg-gradient-to-b from-[#D3B57E] via-[#FAF6EC]/85 to-[#D3B57E]"
                  />

                  {storiesToRender.map((story, idx) => {
                    const storyImg =
                      story.image ||
                      d.gallery?.[idx % (d.gallery?.length || 1)] ||
                      d.photoCover;
                    return (
                      <Reveal
                        key={idx}
                        variant="fade-left"
                        delay={idx * 90}
                        className="relative"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute -left-[41px] top-4 w-7 h-7 rounded-full bg-[#FAF6EC] border-2 border-[#D3B57E] text-[#8F2426] flex items-center justify-center shadow-md z-10"
                        >
                          <Heart className="w-3.5 h-3.5 fill-[#8F2426]" />
                        </span>

                        <span
                          aria-hidden="true"
                          className="absolute -left-[8px] top-6 w-0 h-0 border-y-[7px] border-y-transparent border-r-[8px] border-r-[#FAF6EC]"
                        />

                        <div className="rounded-[14px] bg-[#FAF6EC] p-3.5 pb-5 shadow-[0_10px_24px_rgba(25,5,5,0.28)] border border-[#D3B57E]/65">
                          {storyImg && (
                            <div className="aspect-[16/10] w-full rounded-[10px] overflow-hidden mb-3.5 bg-stone-200 border border-[#B6965E]/35">
                              <img
                                src={storyImg}
                                alt={story.judul}
                                loading="lazy"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                          {story.tahun && (
                            <span
                              className="inline-block mb-1 px-2.5 py-0.5 rounded-full bg-[#4E6B56]/12 text-[#4E6B56] text-[10px] font-bold tracking-wider"
                              style={{ fontFamily: FONT_SANS }}
                            >
                              {story.tahun}
                            </span>
                          )}
                          <h3
                            className="text-[18px] font-bold text-[#8F2426] leading-snug mb-1"
                            style={{ fontFamily: FONT_SERIF_HEAD }}
                          >
                            {story.judul}
                          </h3>
                          <p className="text-[14.5px] leading-[1.6] text-[#2F2A24]">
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
              SECTION 7: GALERI MOMEN BAHAGIA & PREWEDDING VIDEO
             ----------------------------------------------------------------- */}
          {((d.gallery && d.gallery.length > 0) || d.preweddingVideoUrl) && (
            <MotionSection name="gallery">
              <section className="relative px-5 py-14 bg-[#651719] pm-kawung-crimson overflow-hidden">
                <Reveal variant="fade-up" className="text-center mb-7">
                  <h2
                    className="text-[36px] text-[#FAF6EC] leading-tight"
                    style={{ fontFamily: FONT_SCRIPT }}
                  >
                    {d.momentsTitle && d.momentsTitle !== "OUR MOMENTS"
                      ? d.momentsTitle
                      : "Momen Bahagia"}
                  </h2>
                  <KeratonLotusDivider light />
                </Reveal>

                <div className="max-w-[396px] mx-auto space-y-3">
                  {d.preweddingVideoUrl && (
                    <Reveal variant="zoom-in">
                      <div className="w-full aspect-video rounded-[14px] overflow-hidden border border-[#D3B57E]/70 bg-black shadow-lg mb-3">
                        {!isVideoPlaying ? (
                          <button
                            type="button"
                            onClick={() => setIsVideoPlaying(true)}
                            className="pm-focus-ring group relative w-full h-full block cursor-pointer"
                            aria-label="Putar Video Prewedding"
                          >
                            <img
                              src={d.gallery?.[0] || d.photoCover}
                              alt="Sampul Video Prewedding"
                              loading="lazy"
                              className="w-full h-full object-cover opacity-82 group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                              <span className="w-14 h-14 rounded-full bg-[#8F2426]/90 border-2 border-[#E5D2AA] flex items-center justify-center text-[#FAF6EC] shadow-xl group-hover:scale-110 transition-transform">
                                <Play className="w-6 h-6 fill-current ml-0.5" />
                              </span>
                            </div>
                          </button>
                        ) : youtubeEmbed ? (
                          <iframe
                            src={`${youtubeEmbed}${youtubeEmbed.includes("?") ? "&" : "?"}autoplay=1`}
                            title="Video Prewedding"
                            className="w-full h-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        ) : (
                          <video
                            src={d.preweddingVideoUrl}
                            width={1280}
                            height={720}
                            controls
                            autoPlay
                            playsInline
                            preload="metadata"
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                    </Reveal>
                  )}

                  {/* Featured Portraits */}
                  {featuredGallery.map((photoUrl, idx) => (
                    <Reveal
                      key={`feat-${idx}`}
                      variant="fade-up"
                      delay={idx * 80}
                    >
                      <button
                        type="button"
                        onClick={() => d.openLightbox(idx)}
                        aria-label={`Perbesar foto momen ${idx + 1}`}
                        className="pm-focus-ring group relative w-full aspect-[4/5] rounded-[12px] overflow-hidden border border-[#D3B57E]/55 bg-black/25 shadow-md cursor-pointer block"
                      >
                        <img
                          src={photoUrl}
                          alt={`Momen bahagia ${idx + 1}`}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <span className="absolute bottom-2.5 right-2.5 w-7 h-7 rounded-full bg-black/55 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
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
                          <Reveal
                            key={`grid-${globalIdx}`}
                            variant="zoom-in"
                            delay={idx * 60}
                          >
                            <button
                              type="button"
                              onClick={() => d.openLightbox(globalIdx)}
                              aria-label={`Perbesar foto galeri ${globalIdx + 1}`}
                              className="pm-focus-ring group relative w-full aspect-[3/4] rounded-[9px] overflow-hidden border border-[#D3B57E]/45 bg-black/25 cursor-pointer block"
                            >
                              <img
                                src={photoUrl}
                                alt={`Galeri pernikahan ${globalIdx + 1}`}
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
              SECTION 8: TANDA KASIH (WEDDING GIFT BATIK CARDS + WA CONFIRM)
             ----------------------------------------------------------------- */}
          {((d.showDonation && d.bankAccounts.length > 0) ||
            (d.showGift && d.giftAddress)) && (
            <MotionSection name="gift">
              <section className="relative px-5 py-12 pm-ivory-paper overflow-hidden">
                <img
                  src={PM_ASSETS.latarOvalKeraton}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-80"
                />

                <Reveal
                  variant="fade-up"
                  className="relative z-10 max-w-[396px] mx-auto"
                >
                  <div className="p-1.5 rounded-[24px] border border-[#B6965E]">
                    <div className="rounded-[20px] border-2 border-[#8F2426]/85 bg-[#FAF6EC]/95 px-4 py-8 text-center shadow-[0_12px_32px_rgba(92,54,32,0.13)]">
                      <h2
                        className="text-[34px] text-[#8F2426] leading-tight"
                        style={{ fontFamily: FONT_SCRIPT }}
                      >
                        {d.giftTitle || "Wedding Gift"}
                      </h2>

                      <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#2F2A24] px-2">
                        {d.giftSubtitle}
                      </p>

                      <div className="mt-6 space-y-4 text-left">
                        {d.showDonation &&
                          d.bankAccounts.map((acc, idx) => (
                            <div
                              key={idx}
                              className="relative rounded-[14px] p-4.5 text-[#FAF6EC] overflow-hidden shadow-[0_8px_22px_rgba(122,30,32,0.28)] border border-[#D3B57E]/70"
                              style={{
                                background:
                                  "radial-gradient(120% 90% at 95% 15%, rgba(211,181,126,0.28) 0%, transparent 55%), linear-gradient(135deg, #9A2B2D 0%, #7A1E20 58%, #4C1012 100%)",
                              }}
                            >
                              <BatikCardWavesSvg />

                              <div className="relative z-10 flex items-center justify-between gap-3 mb-4">
                                <div className="inline-flex items-center justify-center bg-[#FAF6EC] rounded-[8px] px-3 py-1.5 h-9 shadow-xs">
                                  <span
                                    className="text-[12.5px] font-extrabold tracking-[0.08em] uppercase text-[#8F2426]"
                                    style={{ fontFamily: FONT_SANS }}
                                  >
                                    {acc.bank}
                                  </span>
                                </div>
                                <EmvChipSvg className="w-10 h-7 shrink-0 drop-shadow" />
                              </div>

                              <div className="relative z-10 space-y-0.5 mb-3">
                                <p
                                  className="text-[11px] uppercase tracking-wider text-[#E5D2AA]"
                                  style={{ fontFamily: FONT_SANS }}
                                >
                                  Nomor Rekening
                                </p>
                                <p
                                  className="text-[15.5px] font-semibold tracking-[0.08em] text-white tabular-nums"
                                  style={{ fontFamily: FONT_SANS }}
                                >
                                  {acc.nomor}
                                </p>
                              </div>

                              <div className="relative z-10 flex items-end justify-between gap-3">
                                <div className="min-w-0">
                                  <p
                                    className="text-[11px] uppercase tracking-wider text-[#E5D2AA]"
                                    style={{ fontFamily: FONT_SANS }}
                                  >
                                    Atas Nama
                                  </p>
                                  <p className="text-[15px] italic text-white truncate">
                                    {acc.nama}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => d.copyBank(acc.nomor, idx)}
                                  aria-label={`Salin nomor rekening ${acc.bank}`}
                                  className="pm-focus-ring inline-flex items-center gap-1.5 rounded-full bg-[#FAF6EC] hover:bg-[#F3DC9B] text-[#8F2426] text-[12px] font-bold px-3.5 py-1.5 shadow cursor-pointer shrink-0 transition"
                                  style={{ fontFamily: FONT_SANS }}
                                >
                                  {d.copiedBankIndex === idx ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 text-[#4E6B56]" />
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

                        {d.showGift && d.giftAddress && (
                          <div
                            className="relative rounded-[14px] p-4.5 text-[#FAF6EC] overflow-hidden shadow-[0_8px_22px_rgba(122,30,32,0.28)] border border-[#D3B57E]/70"
                            style={{
                              background:
                                "radial-gradient(120% 90% at 95% 15%, rgba(211,181,126,0.25) 0%, transparent 55%), linear-gradient(135deg, #587760 0%, #3E5945 62%, #293D2E 100%)",
                            }}
                          >
                            <BatikCardWavesSvg />

                            <div className="relative z-10 flex items-center justify-between mb-3">
                              <span
                                className="text-[18px] font-bold text-[#FAF6EC]"
                                style={{ fontFamily: FONT_SERIF_HEAD }}
                              >
                                Kirim Kado Fisik
                              </span>
                              <Gift className="w-6 h-6 text-[#F3DC9B]" />
                            </div>

                            {d.giftRecipient && (
                              <div className="relative z-10 mb-2.5">
                                <p
                                  className="text-[11px] uppercase tracking-wider text-[#E5D2AA]"
                                  style={{ fontFamily: FONT_SANS }}
                                >
                                  Penerima
                                </p>
                                <p className="text-[14.5px] italic text-white">
                                  {d.giftRecipient}
                                </p>
                              </div>
                            )}

                            <div className="relative z-10 flex items-end justify-between gap-3">
                              <div className="min-w-0">
                                <p
                                  className="text-[11px] uppercase tracking-wider text-[#E5D2AA]"
                                  style={{ fontFamily: FONT_SANS }}
                                >
                                  Alamat Pengiriman
                                </p>
                                <p className="text-[13.5px] leading-relaxed text-white/95">
                                  {d.giftAddress}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={d.copyAddress}
                                className="pm-focus-ring inline-flex items-center gap-1.5 rounded-full bg-[#FAF6EC] hover:bg-[#F3DC9B] text-[#2F4735] text-[12px] font-bold px-3.5 py-1.5 shadow cursor-pointer shrink-0 transition"
                                style={{ fontFamily: FONT_SANS }}
                              >
                                {d.copiedAddress ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-[#4E6B56]" />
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

                      <a
                        href={formatWaConfirmUrl(
                          d.giftWa1Phone,
                          d.giftWa1Name || d.brideShort,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pm-focus-ring mt-5 w-full inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-[13px] font-bold text-[#FAF6EC] border border-[#E5D2AA]/70 shadow-md hover:scale-[0.99] transition-transform"
                        style={{
                          backgroundImage:
                            "linear-gradient(80deg, #A93837 0%, #7A1E20 100%)",
                          fontFamily: FONT_SANS,
                        }}
                      >
                        <MessageCircle className="w-4 h-4 text-[#F3DC9B]" />
                        <span>Konfirmasi Tanda Kasih</span>
                      </a>
                    </div>
                  </div>
                </Reveal>
              </section>
            </MotionSection>
          )}

          {/* -----------------------------------------------------------------
              SECTION 9: DOA RESTU & KONFIRMASI KEHADIRAN (WISHES & RSVP)
             ----------------------------------------------------------------- */}
          <MotionSection name="rsvp">
            <section
              id="rsvp-section"
              className="relative px-6 py-13 pm-ivory-paper overflow-hidden"
            >
              <img
                src={PM_ASSETS.latarOvalKeraton}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-78"
              />

              <Reveal
                variant="fade-up"
                className="relative z-10 max-w-[388px] mx-auto space-y-5"
              >
                <div className="text-center space-y-1">
                  <h2
                    className="text-[34px] text-[#8F2426] leading-tight"
                    style={{ fontFamily: FONT_SCRIPT }}
                  >
                    {d.rsvpTitle && d.rsvpTitle !== "RSVP"
                      ? d.rsvpTitle
                      : "Doa & Ucapan"}
                  </h2>
                  <p className="text-[14.5px] text-[#5C5144]">
                    {d.rsvpSubtitle && d.rsvpSubtitle !== "Ucapan & doa"
                      ? d.rsvpSubtitle
                      : "Kirimkan doa restu serta konfirmasi kehadiran Anda di hari bahagia kami."}
                  </p>
                </div>

                <form onSubmit={handleRsvpSubmit} className="space-y-3">
                  <div>
                    <label
                      htmlFor={`${formIdPrefix}-guest-name`}
                      className="sr-only"
                    >
                      Nama Tamu
                    </label>
                    <input
                      id={`${formIdPrefix}-guest-name`}
                      type="text"
                      required
                      maxLength={100}
                      autoComplete="name"
                      value={d.rsvp.name}
                      onChange={(e) => d.rsvp.setName(e.target.value)}
                      disabled={d.rsvp.hasSubmitted}
                      placeholder="Nama Anda"
                      className="w-full h-10 rounded-[10px] bg-[#FAF6EC] border border-[#B6965E]/65 px-3.5 text-[14px] text-[#2F2A24] placeholder:text-[#5C5144]/60 focus:outline-none focus:border-[#8F2426] disabled:opacity-70"
                      style={{ fontFamily: FONT_SANS }}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`${formIdPrefix}-guest-message`}
                      className="sr-only"
                    >
                      Ucapan dan Doa
                    </label>
                    <textarea
                      id={`${formIdPrefix}-guest-message`}
                      rows={3}
                      required
                      maxLength={500}
                      value={d.rsvp.message}
                      onChange={(e) => d.rsvp.setMessage(e.target.value)}
                      disabled={d.rsvp.hasSubmitted}
                      placeholder={
                        d.showSecondPerson !== false
                          ? "Tuliskan ucapan & doa untuk kedua mempelai..."
                          : "Tuliskan ucapan & doa terbaik..."
                      }
                      className="w-full rounded-[10px] bg-[#FAF6EC] border border-[#B6965E]/65 px-3.5 py-2.5 text-[14px] text-[#2F2A24] placeholder:text-[#5C5144]/60 focus:outline-none focus:border-[#8F2426] disabled:opacity-70"
                      style={{ fontFamily: FONT_SANS }}
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <span className="h-px flex-1 bg-[#B6965E]/55" />
                    <span
                      className="text-[12px] font-bold uppercase tracking-wider text-[#5C5144]"
                      style={{ fontFamily: FONT_SANS }}
                    >
                      Konfirmasi Kehadiran
                    </span>
                    <span className="h-px flex-1 bg-[#B6965E]/55" />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { val: "Hadir", Icon: Check },
                      { val: "Tidak Hadir", Icon: X },
                    ].map(({ val, Icon }) => {
                      const active = d.rsvp.status === val;
                      return (
                        <button
                          key={val}
                          type="button"
                          aria-pressed={active}
                          disabled={d.rsvp.hasSubmitted}
                          onClick={() => d.rsvp.setStatus(val)}
                          className={`pm-focus-ring inline-flex items-center justify-center gap-1.5 rounded-full py-2 px-3 text-[13px] font-semibold border transition cursor-pointer disabled:opacity-60 ${
                            active
                              ? "bg-[#8F2426] text-[#FAF6EC] border-[#8F2426] shadow-xs"
                              : "bg-[#FAF6EC]/80 text-[#2F2A24] border-[#B6965E] hover:bg-[#8F2426]/10"
                          }`}
                          style={{ fontFamily: FONT_SANS }}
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
                    className="pm-focus-ring w-full rounded-full bg-[#8F2426] hover:bg-[#7A1E20] text-[#FAF6EC] border border-[#E5D2AA]/65 text-[13.5px] font-bold py-2.5 shadow-md transition cursor-pointer disabled:opacity-55"
                    style={{ fontFamily: FONT_SANS }}
                  >
                    {d.rsvp.hasSubmitted ? "Ucapan Terkirim" : "Kirim Ucapan"}
                  </button>
                </form>

                {/* Live Wishes Feed */}
                {d.rsvp.list && d.rsvp.list.length > 0 && (
                  <div className="pt-2 space-y-2.5">
                    <div className="max-h-[320px] overflow-y-auto pr-1 space-y-2.5">
                      {paginatedRsvps.map((item, idx) => (
                        <div
                          key={item.id || idx}
                          className="rounded-[12px] bg-[#FAF6EC]/92 border border-[#B6965E]/55 px-4 py-3 text-left shadow-xs space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="text-[14.5px] font-bold text-[#8F2426]"
                              style={{ fontFamily: FONT_SERIF_HEAD }}
                            >
                              {item.guest_name}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold ${
                                item.attendance_status === "Hadir"
                                  ? "bg-[#4E6B56]/15 text-[#3B5441]"
                                  : "bg-stone-200 text-stone-700"
                              }`}
                              style={{ fontFamily: FONT_SANS }}
                            >
                              {item.attendance_status || "Hadir"}
                            </span>
                          </div>
                          <p className="text-[14px] leading-[1.55] text-[#2F2A24]">
                            {item.message}
                          </p>
                          <p
                            className="text-[10px] text-[#5C5144]/75"
                            style={{ fontFamily: FONT_SANS }}
                          >
                            {formatRsvpDate(item)}
                          </p>
                        </div>
                      ))}
                    </div>

                    {totalRsvpPages > 1 && (
                      <div
                        className="flex items-center justify-center gap-2 pt-1"
                        style={{ fontFamily: FONT_SANS }}
                      >
                        <button
                          type="button"
                          disabled={rsvpPage <= 1}
                          onClick={() => setRsvpPage((p) => Math.max(1, p - 1))}
                          className="pm-focus-ring px-3 py-1 rounded-full border border-[#8F2426]/40 text-[#8F2426] text-[11px] disabled:opacity-40 cursor-pointer"
                        >
                          « Prev
                        </button>
                        <span className="text-[11px] text-[#5C5144]">
                          {rsvpPage} / {totalRsvpPages}
                        </span>
                        <button
                          type="button"
                          disabled={rsvpPage >= totalRsvpPages}
                          onClick={() =>
                            setRsvpPage((p) => Math.min(totalRsvpPages, p + 1))
                          }
                          className="pm-focus-ring px-3 py-1 rounded-full border border-[#8F2426]/40 text-[#8F2426] text-[11px] disabled:opacity-40 cursor-pointer"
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
              SECTION 10: CLOSING PENDOPO & MERAK GARDEN STAGE + FOOTER
             ----------------------------------------------------------------- */}
          <MotionSection name="closing">
            <section className="relative pm-ivory-paper overflow-hidden pb-44">
              {closingCollagePhotos.length > 0 && (
                <div className="relative w-full overflow-hidden">
                  <div
                    className={`grid ${
                      closingCollagePhotos.length === 1
                        ? "grid-cols-1"
                        : closingCollagePhotos.length === 2
                          ? "grid-cols-2"
                          : "grid-cols-3"
                    } gap-1 bg-[#FAF6EC] p-1.5`}
                  >
                    {closingCollagePhotos.map((src, i) => (
                      <div
                        key={i}
                        className="aspect-[3/4] overflow-hidden bg-stone-200"
                      >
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
                        "linear-gradient(180deg, transparent 0%, rgba(247, 242, 231, 0.96) 100%)",
                    }}
                  />
                </div>
              )}

              {/* Faint Pendopo Joglo Pavilion + Full Bottom Peacock & White Lotus Garden */}
              <img
                src={PM_ASSETS.pendopoJogloTengah}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-24 w-[88%] mx-auto object-contain opacity-24"
              />
              <img
                src={PM_ASSETS.tamanBawahMerak}
                alt=""
                aria-hidden="true"
                data-pm-parallax="-0.12"
                className="pointer-events-none absolute inset-x-0 bottom-0 w-full object-contain object-bottom opacity-95 z-10 pm-sway-bottom"
              />
              <FloatingGoldPetals />

              <Reveal
                variant="fade-up"
                className="relative z-20 px-7 pt-8 pb-8 text-center max-w-[364px] mx-auto space-y-4"
              >
                <div
                  className="px-5 py-5 rounded-[36px]"
                  style={{
                    background:
                      "radial-gradient(ellipse at center, rgba(248,244,234,0.94) 0%, rgba(248,244,234,0.74) 68%, transparent 100%)",
                  }}
                >
                  <h2
                    className="text-[36px] text-[#8F2426] leading-tight"
                    style={{ fontFamily: FONT_SCRIPT }}
                  >
                    {d.closingTitle || "Terima Kasih"}
                  </h2>

                  <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#2F2A24]">
                    {d.closingText}
                  </p>

                  {d.closingGreeting && (
                    <p
                      className="mt-3 text-[13px] font-bold text-[#4E6B56]"
                      style={{ fontFamily: FONT_SANS }}
                    >
                      {d.closingGreeting}
                    </p>
                  )}

                  <KeratonLotusDivider />

                  <div className="pt-2 space-y-1">
                    <p className="text-[14px] font-semibold text-[#5C5144]">
                      {d.closingSignoff || "Kami Yang Berbahagia"}
                    </p>
                    <p
                      className="text-[28px] font-semibold uppercase tracking-[0.06em] text-[#8F2426] leading-tight"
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

            {/* Official SAMSKARA Footer */}
            <footer className="relative z-20 bg-[#7A1E20] text-[#FAF6EC] px-6 py-8 text-center border-t border-[#D3B57E]/55">
              <div className="flex items-center justify-center gap-2.5">
                <DelleaLogo
                  variant="mark"
                  theme="light"
                  size="sm"
                  showTagline={false}
                />
                <span
                  className="whitespace-nowrap text-[11.5px] sm:text-[12.5px] font-semibold uppercase tracking-[0.18em] text-[#F3DC9B]"
                  style={{ fontFamily: FONT_SANS }}
                >
                  {brandIdentity}
                </span>
              </div>
            </footer>
          </MotionSection>
        </div>

        {/* Floating Music Disc Control */}
        {d.isOpened && (
          <button
            type="button"
            onClick={d.toggleMusic}
            aria-label={d.isPlayingMusic ? "Jeda Musik" : "Putar Musik"}
            className="pm-focus-ring fixed bottom-[32px] right-[18px] z-40 w-[38px] h-[38px] rounded-full bg-[#8F2426]/92 backdrop-blur-md border border-[#E5D2AA]/75 flex items-center justify-center text-[#F3DC9B] shadow-[0_6px_18px_rgba(122,30,32,0.42)] hover:scale-110 transition cursor-pointer"
          >
            <Disc
              className={`w-5 h-5 ${d.isPlayingMusic ? "animate-spin" : "opacity-70"}`}
              style={{ animationDuration: "3s" }}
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
            d.showSecondPerson !== false
              ? `${d.groomShort} & ${d.brideShort}`
              : d.groomShort
          }
          accentColor="#D3B57E"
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
