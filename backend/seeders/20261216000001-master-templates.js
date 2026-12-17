'use strict';

const MASTER_TEMPLATES = [
  {
    template_code: 'mildness',
    name: 'Mildness Earthy Sage & Luxury Ivory',
    thumbnail_url:
      'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&auto=format&fit=crop&q=80',
    is_active: true,
    default_content_json: null,
  },
  {
    template_code: 'snap-photo',
    name: 'Snap Photo Cinematic Dark',
    thumbnail_url:
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=600&auto=format&fit=crop&q=80',
    is_active: true,
    default_content_json: null,
  },
  {
    template_code: 'timeless-snapshot',
    name: 'Timeless Snapshot Vintage Polaroid',
    thumbnail_url:
      'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=600&auto=format&fit=crop&q=80',
    is_active: true,
    default_content_json: null,
  },
  {
    template_code: 'serein',
    name: 'Serein Minimalist Luxury',
    thumbnail_url:
      'https://images.unsplash.com/photo-1545232979-8bf68ee9b1af?w=600&auto=format&fit=crop&q=80',
    is_active: true,
    default_content_json: null,
  },
  {
    template_code: 'rustic-wood',
    name: 'Rustic Wood & Botanical',
    thumbnail_url:
      'https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=600&auto=format&fit=crop&q=80',
    is_active: true,
    default_content_json: null,
  },
  {
    template_code: 'elegant-gold',
    name: 'Royal Gold & Black Velvet',
    thumbnail_url:
      'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=600&auto=format&fit=crop&q=80',
    is_active: true,
    default_content_json: null,
  },
  {
    template_code: 'crimson-rose',
    name: 'Crimson Rose & Pure Elegance',
    thumbnail_url:
      'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&auto=format&fit=crop&q=80',
    is_active: true,
    default_content_json: null,
  },
  {
    template_code: 'jawa-keraton',
    name: 'Keraton Jawa Sogan & Emas',
    thumbnail_url:
      'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=600&auto=format&fit=crop&q=80',
    is_active: true,
    default_content_json: null,
  },
  {
    template_code: 'sunda-priangan',
    name: 'Priangan Hijau Sunda',
    thumbnail_url:
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=600&auto=format&fit=crop&q=80',
    is_active: true,
    default_content_json: null,
  },
  {
    template_code: 'forest-tropical',
    name: 'Forest Tropical & Botanical Luxury',
    thumbnail_url: '/images/forest-gate-frame.jpg',
    is_active: true,
    default_content_json: {
      templateEventType: 'wedding',
      eventType: 'wedding',
      styleCategory: 'rustic',
      packageTier: 'intimate',
      showQr: false,
      introVideoUrl: '/videos/forest-intro.mp4',
      tag: 'Botanical',
    },
  },
  {
    template_code: 'jawa-kembar-mayang',
    name: 'Kembar Mayang Sage & Copper',
    thumbnail_url:
      'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=600&auto=format&fit=crop&q=80',
    is_active: true,
    default_content_json: null,
  },
  {
    template_code: 'noir-velvet',
    name: 'Noir Velvet Motion',
    thumbnail_url:
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=600&auto=format&fit=crop&q=80',
    is_active: true,
    default_content_json: null,
  },
  {
    template_code: 'drapery-pink',
    name: 'Drapery Pink & Vintage Lace',
    thumbnail_url: '/images/drapery-pink/demo-couple-1.jpg',
    is_active: true,
    default_content_json: {
      judulPembuka: 'The Wedding Of',
      judulGaleri: 'Momen Bahagia Kami',
      judulKisah: 'Kisah Cinta Kami',
      judulKado: 'Kirim Hadiah',
      dresscodeTitle: 'Dress Code',
      dresscodeText:
        'Kami dengan hormat menganjurkan para tamu kami untuk mengenakan warna-warna ini untuk hari istimewa kami.',
      dresscodeColors: ['#fdf9f6', '#a96d79', '#68333e'],
    },
  },
  {
    template_code: 'burgundy-gala',
    name: 'Burgundy Gala Envelope',
    thumbnail_url: '/images/burgundy-gala/envelope-closed.png',
    is_active: true,
    default_content_json: {
      templateEventType: 'event',
      eventType: 'event',
      showSecondEvent: false,
      showDresscode: false,
      showDonation: false,
      showGift: false,
      styleCategory: 'modern',
      packageTier: 'signature',
      tag: 'Acara & Gala',
      judulPembuka: 'SPECIAL EVENT INVITATION',
      seatPlanTitle: 'Seat Plan & Denah Ruangan',
      seatPlanCaption:
        'Silakan periksa posisi meja atau tempat duduk Anda melalui denah di bawah ini. Ketuk gambar untuk memperbesar.',
    },
  },
  {
    template_code: 'maroon-songket',
    name: 'Maharani Songket & Maroon Peony',
    thumbnail_url: '/images/maroon-songket/09-komposit-akhir-referensi.png',
    is_active: true,
    default_content_json: {
      templateEventType: 'wedding',
      eventType: 'wedding',
      styleCategory: 'tradisional',
      packageTier: 'signature',
      tag: 'Heritage Maroon',
      introVideoUrl: '/videos/maroon-songket-opening.mp4',
      footerText: 'SAMSKARA X STORY TAMUVA',
      judulPembuka: 'The Wedding Of',
      judulGaleri: 'Our Moments',
      judulKisah: 'Love Story',
      judulKado: 'Wedding Gift',
      judulRsvp: 'Wishes',
      subjudulRsvp: 'Berikan doa dan ucapan terbaik untuk kami.',
      dresscodeTitle: 'Dresscode',
      dresscodeText:
        'Kami dengan hormat menganjurkan tamu kami untuk mengenakan warna-warna ini untuk hari istimewa kami.',
      dresscodeColors: ['#7B4308', '#2E5618', '#9E2222', '#FDE8CD'],
      motionDirection: 'up',
      motionDuration: 0.85,
      motionSections: {
        hero: 'down',
        couple: 'left',
        events: 'right',
        stories: 'left',
        gallery: 'up',
        gift: 'up',
        rsvp: 'up',
        closing: 'up',
      },
    },
  },
  {
    template_code: 'pendopo-merak',
    name: 'Pendopo Joglo & Merak Keraton',
    thumbnail_url: '/images/pendopo-merak/02-pendopo-joglo-penuh.png',
    is_active: true,
    default_content_json: {
      templateEventType: 'wedding',
      eventType: 'wedding',
      styleCategory: 'tradisional',
      packageTier: 'signature',
      tag: 'Heritage Joglo',
      introVideoUrl: '/videos/pendopo-merak-opening.mp4',
      footerText: 'SAMSKARA X STORY TAMUVA',
      judulPembuka: 'The Wedding Of',
      judulGaleri: 'Momen Bahagia',
      judulKisah: 'Kisah Cinta Kami',
      judulKado: 'Wedding Gift',
      judulRsvp: 'Doa & Ucapan',
      subjudulRsvp:
        'Kirimkan doa restu serta konfirmasi kehadiran Anda di hari bahagia kami.',
      dresscodeTitle: 'Dresscode',
      dresscodeText:
        'Dengan penuh hormat kami menganjurkan para tamu undangan mengenakan busana bernuansa warna berikut.',
      dresscodeColors: ['#8F2426', '#4E6B56', '#B6965E', '#F5EFE2'],
      motionDirection: 'up',
      motionDuration: 0.85,
      motionSections: {
        hero: 'down',
        couple: 'left',
        events: 'right',
        stories: 'left',
        gallery: 'up',
        gift: 'up',
        rsvp: 'up',
        closing: 'up',
      },
    },
  },
];

/**
 * Menambahkan master templates yang belum ada di database tanpa menghapus
 * atau menimpa template yang sudah ada (aman untuk production).
 */
async function seedMasterTemplates(queryInterface) {
  const tableInfo = await queryInterface.describeTable('templates');
  const hasDefaultContentCol = Boolean(tableInfo && tableInfo.default_content_json);

  const [existingRows] = await queryInterface.sequelize.query(
    'SELECT id, template_code FROM `templates`'
  );
  const existingCodes = new Set(
    (existingRows || []).map((row) => String(row.template_code || '').toLowerCase())
  );

  const now = new Date();
  const rowsToInsert = MASTER_TEMPLATES.filter(
    (tmpl) => !existingCodes.has(tmpl.template_code.toLowerCase())
  ).map((tmpl) => {
    const record = {
      template_code: tmpl.template_code,
      name: tmpl.name,
      thumbnail_url: tmpl.thumbnail_url,
      is_active: tmpl.is_active,
      created_at: now,
      updated_at: now,
    };

    if (hasDefaultContentCol) {
      record.default_content_json = tmpl.default_content_json
        ? JSON.stringify(tmpl.default_content_json)
        : null;
    }

    return record;
  });

  if (rowsToInsert.length > 0) {
    await queryInterface.bulkInsert('templates', rowsToInsert);
  }
}

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  MASTER_TEMPLATES,
  seedMasterTemplates,

  async up(queryInterface) {
    await seedMasterTemplates(queryInterface);
  },

  async down(queryInterface, Sequelize) {
    // Hanya hapus template master yang belum dipakai oleh undangan mana pun
    const [usedRows] = await queryInterface.sequelize.query(
      'SELECT DISTINCT template_id FROM `invitations` WHERE template_id IS NOT NULL'
    );
    const usedIds = (usedRows || []).map((r) => r.template_id).filter(Boolean);
    const masterCodes = MASTER_TEMPLATES.map((t) => t.template_code);

    const whereClause = {
      template_code: masterCodes,
    };
    if (usedIds.length > 0) {
      whereClause.id = { [Sequelize.Op.notIn]: usedIds };
    }

    await queryInterface.bulkDelete('templates', whereClause, {});
  },
};
