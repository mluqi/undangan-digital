import React, { useState, useEffect, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  QrCode,
  X,
  ChevronUp,
  Crown,
} from 'lucide-react';

/**
 * MODAL LAYAR PENUH QR CHECK-IN (OPTIMASI FAST-SCAN KONTRAST TINGGI)
 * Dipakai seragam di seluruh template undangan agar QR Code mudah dipindai
 * langsung oleh scanner petugas registrasi di pintu masuk acara.
 */
export const FullScreenQrModal = ({
  isOpen,
  onClose,
  qrValue,
  guestName = 'Tamu Undangan',
  guestCategory = 'Reguler',
  guestPax = 1,
}) => {
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const normalizedCat = (guestCategory || 'Reguler').trim();
  const isVvip = normalizedCat.toUpperCase() === 'VVIP';
  const isVip = isVvip || normalizedCat.toUpperCase() === 'VIP';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="QR Check-In Tamu"
      className="fixed inset-0 z-[80] bg-white text-black flex flex-col justify-between p-5 sm:p-8 select-none animate-in fade-in-0 duration-200"
      onClick={onClose}
    >
      {/* Header Info */}
      <div
        className="flex items-start justify-between gap-3 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-left min-w-0">
          <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.24em] text-[#6B1228]">
            {isVip && <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
            <span>
              {isVvip ? 'VVIP QR Check-In Tamu' : isVip ? 'VIP QR Check-In Tamu' : 'QR Check-In Tamu'}
            </span>
          </p>
          {guestName && (
            <h3 className="font-cinzel text-lg sm:text-xl font-bold text-black truncate mt-0.5">
              {guestName}
            </h3>
          )}
          <p className="text-xs font-semibold text-neutral-600 mt-0.5">
            {normalizedCat} • {guestPax} Tamu
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup QR Check-In"
          className="p-2.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-black transition-colors cursor-pointer shrink-0"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Huge Full-Width High-Contrast QR Code (Fast Scan Optimized) */}
      <div
        className="flex-1 flex flex-col items-center justify-center py-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full max-w-[420px] flex items-center justify-center p-3 sm:p-5 bg-white">
          <QRCodeSVG
            value={qrValue || 'https://undangan.id/checkin'}
            size={380}
            level="L"
            includeMargin={true}
            bgColor="#FFFFFF"
            fgColor="#000000"
            style={{ width: '100%', height: 'auto', maxHeight: '62vh' }}
          />
        </div>
        <p className="text-xs text-neutral-600 text-center max-w-xs mt-2">
          Arahkan QR Code ini ke scanner petugas registrasi di pintu masuk.
        </p>
      </div>

      {/* Bottom Close Action */}
      <div
        className="shrink-0 flex justify-center pt-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="w-full max-w-xs py-3 rounded-full bg-[#3B0A17] hover:bg-[#521022] text-white text-xs font-bold uppercase tracking-[0.2em] transition-colors cursor-pointer"
        >
          Tutup QR Code
        </button>
      </div>
    </div>
  );
};

/**
 * FLOATING CONTROLS FOR DIGITAL INVITATION
 * 1. Floater Penanda Buku di samping (Bookmark QR Pass):
 *    Menempel di sisi kiri layar seperti penanda buku pita mewah.
 *    Ketika diklik, memunculkan modal kartu akses QR tamu lengkap.
 * 2. Floater Scroll to Top di kanan bawah:
 *    Tombol melayang di pojok kanan bawah untuk scroll kembali ke paling atas secara halus.
 */

export const InvitationFloatingControls = ({
  qrValue,
  guest,
  guestName = 'Tamu Undangan',
  guestCategory: guestCategoryProp,
  guestPax: guestPaxProp,
  isOpened = false,
  showQr = true, // Mengatur apakah floater penanda buku QR ditampilkan atau disembunyikan
  showQrFloater = true, // Khusus menyembunyikan tombol melayang QR (modal tetap bisa dibuka dari tombol konten)
  accentColor = '#DFB76C', // default gold/amber
  theme = 'gold', // 'gold' | 'wood' | 'dark' | 'sage'
  isOpen: externalIsOpen,
  onOpenChange: setExternalIsOpen,
}) => {
  const guestCategory = guestCategoryProp || guest?.category || 'Reguler';
  const guestPax = guestPaxProp || guest?.pax || 1;
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isQrModalOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;
  const setIsQrModalOpen = (val) => {
    setInternalIsOpen(val);
    if (setExternalIsOpen) setExternalIsOpen(val);
  };
  const [showScrollTop, setShowScrollTop] = useState(false);
  const widgetRef = useRef(null);

  // Monitor scroll untuk menampilkan / menyembunyikan tombol scroll to top
  useEffect(() => {
    if (!isOpened) return;

    const checkScroll = () => {
      // Periksa apakah berada di dalam container scrollable (seperti modal preview) atau window utama
      const scrollableParent = widgetRef.current?.closest('.overflow-y-auto');
      const currentScroll = scrollableParent
        ? scrollableParent.scrollTop
        : window.pageYOffset || document.documentElement.scrollTop;

      setShowScrollTop(currentScroll > 250);
    };

    window.addEventListener('scroll', checkScroll, { passive: true });

    const scrollableParent = widgetRef.current?.closest('.overflow-y-auto');
    if (scrollableParent) {
      scrollableParent.addEventListener('scroll', checkScroll, { passive: true });
    }

    return () => {
      window.removeEventListener('scroll', checkScroll);
      if (scrollableParent) {
        scrollableParent.removeEventListener('scroll', checkScroll);
      }
    };
  }, [isOpened]);

  // Handler Scroll ke atas secara smooth
  const handleScrollToTop = () => {
    const scrollableParent = widgetRef.current?.closest('.overflow-y-auto');
    if (scrollableParent) {
      scrollableParent.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!isOpened) return null;

  const isVvip = (guestCategory || '').trim().toUpperCase() === 'VVIP';
  const isVip = isVvip || (guestCategory || '').trim().toUpperCase() === 'VIP';
  const isGrup = (guestCategory || '').trim().toLowerCase() === 'grup';
  const canShowQr = showQr && !isGrup;

  // Tema styling terpadu untuk Floater dan Modal QR Code
  const getThemeStyles = () => {
    switch (theme) {
      case 'forest':
      case 'tropical':
        return {
          bg: 'bg-gradient-to-r from-[#071E14] via-[#0C2A1C] to-[#14422B]',
          border: 'border-[#52B788]/60',
          text: 'text-[#D8F3DC]',
          badgeBg: 'bg-[#2D6A4F]/40',
          badgeText: 'text-[#A6D854]',
          modalBg: 'bg-[#04120B]',
          modalBorder: 'border-[#52B788]/40',
          modalGlow: 'bg-[#52B788]/20',
          modalBadgeBg: 'bg-[#2D6A4F]/40 border-[#52B788]/50 text-[#A6D854]',
          qrShadow: 'shadow-[0_0_25px_rgba(166,216,84,0.3)]',
          btnPrimary: 'bg-gradient-to-r from-[#2F8A48] via-[#52B788] to-[#2F8A48] text-[#04120B] shadow-[#52B788]/30',
          infoCardBg: 'bg-[#071E14]/90 border-[#52B788]/20',
        };
      case 'crimson':
      case 'maroon':
        return {
          bg: 'bg-gradient-to-r from-[#4A070A] via-[#660D14] to-[#80141D]',
          border: 'border-[#E5989B]/50',
          text: 'text-[#FFF5F5]',
          badgeBg: 'bg-[#80141D]/40',
          badgeText: 'text-[#FAD2D4]',
          modalBg: 'bg-[#250306]',
          modalBorder: 'border-[#E5989B]/40',
          modalGlow: 'bg-[#B32430]/25',
          modalBadgeBg: 'bg-[#80141D]/40 border-[#E5989B]/50 text-[#FAD2D4]',
          qrShadow: 'shadow-[0_0_25px_rgba(229,152,155,0.35)]',
          btnPrimary: 'bg-gradient-to-r from-[#8A151F] via-[#B32430] to-[#8A151F] text-white shadow-[#B32430]/30',
          infoCardBg: 'bg-[#380509]/90 border-[#E5989B]/20',
        };
      case 'wood':
      case 'rustic':
        return {
          bg: 'bg-gradient-to-r from-[#2A1B10] via-[#3E2717] to-[#4A2F1B]',
          border: 'border-[#8C6239]/60',
          text: 'text-[#F5EEE6]',
          badgeBg: 'bg-[#8C6239]/30',
          badgeText: 'text-[#D8C3A5]',
          modalBg: 'bg-[#1F140D]',
          modalBorder: 'border-[#8C6239]/40',
          modalGlow: 'bg-[#8C6239]/25',
          modalBadgeBg: 'bg-[#8C6239]/30 border-[#8C6239]/50 text-[#D8C3A5]',
          qrShadow: 'shadow-[0_0_25px_rgba(140,98,57,0.35)]',
          btnPrimary: 'bg-gradient-to-r from-[#8C6239] via-[#A87B4F] to-[#8C6239] text-[#1F140D] font-bold shadow-[#8C6239]/30',
          infoCardBg: 'bg-[#2C1D13]/90 border-[#8C6239]/20',
        };
      case 'sage':
      case 'mildness':
        return {
          bg: 'bg-gradient-to-r from-[#1E2E24] via-[#2D4536] to-[#3B5A46]',
          border: 'border-[#6B9080]/60',
          text: 'text-[#EAF4F4]',
          badgeBg: 'bg-[#6B9080]/30',
          badgeText: 'text-[#A4C3B2]',
          modalBg: 'bg-[#14221A]',
          modalBorder: 'border-[#6B9080]/40',
          modalGlow: 'bg-[#6B9080]/25',
          modalBadgeBg: 'bg-[#6B9080]/30 border-[#6B9080]/50 text-[#A4C3B2]',
          qrShadow: 'shadow-[0_0_25px_rgba(107,144,128,0.35)]',
          btnPrimary: 'bg-gradient-to-r from-[#4D6A5D] via-[#6B9080] to-[#4D6A5D] text-white shadow-[#6B9080]/30',
          infoCardBg: 'bg-[#1E3026]/90 border-[#6B9080]/20',
        };
      case 'dark':
      case 'snap-photo':
        return {
          bg: 'bg-gradient-to-r from-stone-950 via-stone-900 to-stone-850',
          border: 'border-white/20',
          text: 'text-white',
          badgeBg: 'bg-white/10',
          badgeText: 'text-amber-300',
          modalBg: 'bg-zinc-950',
          modalBorder: 'border-zinc-700/60',
          modalGlow: 'bg-amber-500/15',
          modalBadgeBg: 'bg-amber-500/20 border-amber-400/40 text-amber-300',
          qrShadow: 'shadow-[0_0_25px_rgba(245,185,66,0.3)]',
          btnPrimary: 'bg-gradient-to-r from-amber-500 to-amber-600 text-black font-bold shadow-amber-500/25',
          infoCardBg: 'bg-zinc-900/90 border-white/10',
        };
      default: // gold / royal
        return {
          bg: 'bg-gradient-to-r from-[#141824] via-[#1B2232] to-[#252E42]',
          border: 'border-[#DFB76C]/60',
          text: 'text-[#F5DE9C]',
          badgeBg: 'bg-[#DFB76C]/20',
          badgeText: 'text-[#DFB76C]',
          modalBg: 'bg-[#10141D]',
          modalBorder: 'border-[#DFB76C]/40',
          modalGlow: 'bg-[#DFB76C]/20',
          modalBadgeBg: 'bg-[#DFB76C]/20 border-[#DFB76C]/40 text-[#DFB76C]',
          qrShadow: 'shadow-[0_0_25px_rgba(223,183,108,0.35)]',
          btnPrimary: 'bg-gradient-to-r from-[#DFB76C] to-[#B88728] text-black font-bold shadow-[#DFB76C]/30',
          infoCardBg: 'bg-[#161C28]/90 border-[#DFB76C]/20',
        };
    }
  };

  const style = getThemeStyles();

  const hasFloatingQr = canShowQr && showQrFloater && theme !== 'forest';

  return (
    <div ref={widgetRef} className="pointer-events-auto">
      {/* ============================================================== */}
      {/* 1. FLOATER SCROLL TO TOP DI ATAS FLOATING QR & TOMBOL MUSIK    */}
      {/* ============================================================== */}
      {showScrollTop && (
        <div
          className={`fixed right-4 sm:right-6 z-40 animate-in fade-in-0 zoom-in-95 duration-200 transition-all ${
            hasFloatingQr
              ? 'bottom-[12.5rem] sm:bottom-[13rem]'
              : 'bottom-[4.75rem] sm:bottom-[5rem]'
          }`}
        >
          <button
            type="button"
            onClick={handleScrollToTop}
            className={`w-11 h-11 rounded-full flex items-center justify-center ${style.bg} ${style.border} border shadow-[0_4px_20px_rgba(0,0,0,0.4)] backdrop-blur-md cursor-pointer transition-all duration-300 hover:scale-110 active:scale-95 group`}
            title="Kembali ke Bagian Paling Atas"
            aria-label="Scroll ke atas"
          >
            <ChevronUp
              className="w-5 h-5 transition-transform duration-200 group-hover:-translate-y-0.5"
              style={{ color: accentColor }}
            />
          </button>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. FLOATER QR CODE TAMU VERTIKAL (DI BAWAH ICON SCROLL)        */}
      {/* ============================================================== */}
      {hasFloatingQr && (
        <div className="fixed bottom-[4.75rem] right-4 sm:bottom-[5rem] sm:right-6 z-40 select-none animate-in fade-in-0 zoom-in-95 duration-300 transition-all">
          <div className="relative group">
            {/* Subtle glowing halo on floater */}
            <div
              className="absolute -inset-0.5 rounded-2xl blur-xs opacity-60 group-hover:opacity-100 transition-opacity animate-pulse"
              style={{ backgroundColor: accentColor }}
            />

            {/* Vertical Pill Tag Button */}
            <button
              type="button"
              onClick={() => setIsQrModalOpen(true)}
              className={`relative flex flex-col items-center justify-center w-9 sm:w-10 py-2.5 px-1 rounded-2xl ${style.bg} ${style.border} border shadow-[0_6px_25px_rgba(0,0,0,0.5)] backdrop-blur-md cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:brightness-110 active:scale-95`}
              title="Buka QR Code Check-In Tamu"
              aria-label="QR Code Tamu"
            >
              {/* QR Icon Box with Ping dot */}
              <div
                className={`relative flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-xl ${style.badgeBg} ${style.badgeText} border border-current/30 shrink-0 mb-1`}
              >
                <QrCode className="w-3.5 h-3.5" />
                <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-emerald-400 rounded-full" />
              </div>

              {/* Vertical Text Label "QR TAMU" memanjang ke bawah */}
              <span
                className="text-[8px] sm:text-[8.5px] font-sans font-bold tracking-[0.2em] uppercase select-none text-white/95 my-1"
                style={{
                  writingMode: 'vertical-rl',
                  textOrientation: 'mixed',
                  transform: 'rotate(180deg)',
                }}
              >
                QR TAMU
              </span>

              {/* VIP Crown or Status Icon */}
              {isVip && (
                <Crown className="w-3 h-3 text-amber-400 mt-0.5 shrink-0" />
              )}
            </button>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 3. MODAL FULL-SCREEN QR CODE TAMU (FAST-SCAN KONTRAST TINGGI)  */}
      {/* ============================================================== */}
      <FullScreenQrModal
        isOpen={Boolean(canShowQr && isQrModalOpen)}
        onClose={() => setIsQrModalOpen(false)}
        qrValue={qrValue}
        guestName={guestName}
        guestCategory={guestCategory}
        guestPax={guestPax}
      />
    </div>
  );
};
