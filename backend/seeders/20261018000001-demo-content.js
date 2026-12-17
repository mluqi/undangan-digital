'use strict';

const { seedMasterTemplates } = require('./20261216000001-master-templates');

const DEMO_INVITATIONS = [
  {
    slug: 'fajar-dan-aminah',
    template_code: 'mildness',
    client_name: 'Pernikahan Fajar & Aminah',
    expired_at: new Date('2026-12-31'),
    content_json: {
      mempelaiPria: 'Ahmad Fajar, S.T.',
      mempelaiWanita: 'Siti Aminah, S.Pd.',
      ayahPria: 'Bpk. H. Abdurrahman',
      ibuPria: 'Ibu Hj. Maryam',
      ayahWanita: 'Bpk. H. Ahmad Dahlan',
      ibuWanita: 'Ibu Hj. Fatimah',
      akad: {
        tanggal: 'Minggu, 15 November 2026',
        waktu: '08:00 - 10:00 WIB',
        lokasi: 'Masjid Agung Al-Akbar Surabaya',
      },
      resepsi: {
        tanggal: 'Minggu, 15 November 2026',
        waktu: '11:00 - 14:00 WIB',
        lokasi: 'Grand Ballroom Hotel Majapahit, Surabaya',
      },
      ayat: 'QS. Ar-Rum: 21',
      kisah: [
        {
          tahun: '2021',
          judul: 'Awal Pertemuan',
          cerita:
            'Takdir mempertemukan kami pertama kali di Surabaya dalam sebuah acara edukasi. Dari sekadar obrolan santai, tumbuh ketertarikan dan kekaguman satu sama lain.',
        },
        {
          tahun: '2023',
          judul: 'Menjalin Komitmen',
          cerita:
            'Seiring berjalannya waktu, saling memahami visi hidup dan nilai-nilai kebaikan membawa kami pada keputusan untuk melangkah lebih serius bersama dalam ridho Allah.',
        },
        {
          tahun: '2026',
          judul: 'Lamaran Menuju Akad',
          cerita:
            'Dengan restu kedua orang tua dan keluarga tercinta, kami memantapkan niat suci ini untuk menyempurnakan separuh agama menuju ikatan pernikahan yang berkah.',
        },
      ],
      fotoCover: '/images/defaults/couple-cover.jpg',
      fotoPria: '/images/defaults/groom.jpg',
      fotoWanita: '/images/defaults/bride.jpg',
      galeri: [
        '/images/defaults/couple-cover.jpg',
        '/images/defaults/gallery-hands.jpg',
        '/images/defaults/gallery-bouquet.jpg',
        '/images/defaults/bride.jpg',
        '/images/defaults/groom.jpg',
      ],
      rekening: [
        {
          bank: 'Bank BCA',
          nomor: '0182938192',
          nama: 'Ahmad Fajar',
        },
        {
          bank: 'Bank Syariah Indonesia (BSI)',
          nomor: '7192830192',
          nama: 'Siti Aminah',
        },
      ],
      alamatKado:
        'Perumahan Graha Asri Blok C No. 12, Pagesangan, Kec. Jambangan, Surabaya (0812-3456-7890)',
    },
  },
  {
    slug: 'dimas-dan-rini',
    template_code: 'snap-photo',
    client_name: 'Walimah Dimas & Rini',
    expired_at: new Date('2026-11-20'),
    content_json: {
      mempelaiPria: 'Dimas Anggara',
      mempelaiWanita: 'Rini Yulianti',
      akad: {
        tanggal: 'Sabtu, 21 November 2026',
        waktu: '09:00 WIB',
        lokasi: 'Gedung Sasana Budaya Ganesha (Sabuga), Bandung',
      },
    },
  },
  {
    slug: 'arya-dan-bella',
    template_code: 'serein',
    client_name: 'The Wedding of Arya & Bella',
    expired_at: new Date('2027-01-10'),
    content_json: {
      mempelaiPria: 'Arya Saloka',
      mempelaiWanita: 'Bella Safira',
      lokasi: 'Plataran Dharmawangsa, Jakarta Selatan',
    },
  },
  {
    slug: 'raden-dan-kartika',
    template_code: 'rustic-wood',
    client_name: 'Pernikahan Adat Raden & Kartika',
    expired_at: new Date('2026-12-15'),
    content_json: {
      mempelaiPria: 'Raden Mas Danang',
      mempelaiWanita: 'Kartika Chandra',
      lokasi: 'Pendopo Agung Royal Ambarrukmo, Yogyakarta',
    },
  },
  {
    slug: 'fajar-dan-nabila',
    template_code: 'timeless-snapshot',
    client_name: 'Resepsi Fajar & Nabila',
    expired_at: new Date('2026-09-01'),
    content_json: {
      mempelaiPria: 'Fajar Nugraha',
      mempelaiWanita: 'Nabila Syakieb',
      lokasi: 'Balai Samudera Kelapa Gading, Jakarta',
    },
  },
];

const DEMO_RSVPS = [
  {
    invitation_slug: 'fajar-dan-aminah',
    guest_name: 'Ustadz Ahmad Fauzi & Keluarga',
    attendance_status: 'Hadir',
    message:
      'Barakallahu laka wa baraka alaika wa jamaa bainakuma fii khair. Semoga sakinah mawaddah warahmah.',
    offsetHours: 72,
  },
  {
    invitation_slug: 'fajar-dan-aminah',
    guest_name: 'Budi Santoso (Teman Kuliah)',
    attendance_status: 'Hadir',
    message:
      'Selamat menempuh hidup baru sahabatku Fajar & Aminah! Sukses selalu dan langgeng sampai tua.',
    offsetHours: 48,
  },
  {
    invitation_slug: 'fajar-dan-aminah',
    guest_name: 'Citra Dewi',
    attendance_status: 'Tidak Hadir',
    message:
      'Mohon maaf belum bisa hadir karena bersamaan dengan tugas luar kota. Doa terbaik untuk kedua mempelai!',
    offsetHours: 20,
  },
  {
    invitation_slug: 'fajar-dan-aminah',
    guest_name: 'Dani Pratama',
    attendance_status: 'Ragu-ragu',
    message:
      'InsyaAllah diusahakan hadir ya mas Fajar, masih nunggu jadwal tiket penerbangan.',
    offsetHours: 15,
  },
  {
    invitation_slug: 'fajar-dan-aminah',
    guest_name: 'Eko Prasetyo & Maya',
    attendance_status: 'Hadir',
    message:
      'Happy wedding Fajar & Aminah! Selamat mengarungi bahtera rumah tangga baru.',
    offsetHours: 10,
  },
  {
    invitation_slug: 'fajar-dan-aminah',
    guest_name: 'Farhan Kurniadi',
    attendance_status: 'Hadir',
    message:
      'Selamat bro! Semoga pernikahannya diberkahi keturunan yang sholeh dan sholehah.',
    offsetHours: 5,
  },
  {
    invitation_slug: 'fajar-dan-aminah',
    guest_name: 'Gita Gutawa',
    attendance_status: 'Hadir',
    message:
      'Selamat berbahagia Aminah dan Fajar, semoga cinta kalian senantiasa mekar abadi!',
    offsetHours: 2,
  },
  {
    invitation_slug: 'fajar-dan-aminah',
    guest_name: 'Hendra Gunawan',
    attendance_status: 'Tidak Hadir',
    message:
      'Selamat ya Fajar, maaf berhalangan hadir. Turut mendoakan kelancaran acaranya.',
    offsetHours: 1,
  },
  {
    invitation_slug: 'dimas-dan-rini',
    guest_name: 'Irfan Hakim',
    attendance_status: 'Hadir',
    message:
      'Selamat buat Dimas dan Rini! Semoga acaranya lancar tanpa halangan suatu apapun.',
    offsetHours: 18,
  },
  {
    invitation_slug: 'dimas-dan-rini',
    guest_name: 'Joko Anwar',
    attendance_status: 'Hadir',
    message: 'Happy wedding! Semoga menjadi pasangan idaman selamanya.',
    offsetHours: 12,
  },
  {
    invitation_slug: 'dimas-dan-rini',
    guest_name: 'Kevin Sanjaya',
    attendance_status: 'Ragu-ragu',
    message: 'Semoga bisa hadir tepat waktu di Sabuga Bandung.',
    offsetHours: 6,
  },
  {
    invitation_slug: 'dimas-dan-rini',
    guest_name: 'Larasati Putri',
    attendance_status: 'Hadir',
    message: 'Cantik banget undangannya! Selamat ya Rini & Dimas tercinta.',
    offsetHours: 1,
  },
];

const DEMO_GUESTS = [
  {
    invitation_slug: 'fajar-dan-aminah',
    name: 'Arya Mahendra',
    category: 'Reguler',
    qr_code: '51486111-99f6-4606-ba81-ef3afadc618b',
    qr_link:
      'https://app.tamuva.com/events/bb8213df-5f1a-4711-810f-3197e7b00143/checkin?guestId=51486111-99f6-4606-ba81-ef3afadc618b',
    pax: 1,
    phone_number: '081234567890',
    is_checked_in: false,
    check_in_offset_hours: null,
  },
  {
    invitation_slug: 'fajar-dan-aminah',
    name: 'Bilal Faiz Ramadhan',
    category: 'Reguler',
    qr_code: '23703a37-22b6-4723-93bf-6841dbf613e1',
    qr_link:
      'https://app.tamuva.com/events/bb8213df-5f1a-4711-810f-3197e7b00143/checkin?guestId=23703a37-22b6-4723-93bf-6841dbf613e1',
    pax: 1,
    phone_number: '081234567891',
    is_checked_in: true,
    check_in_offset_hours: 2,
  },
  {
    invitation_slug: 'fajar-dan-aminah',
    name: 'Dhika Bawon',
    category: 'Reguler',
    qr_code: '704566b8-c201-4f99-a6e8-ccb860e16a0e',
    qr_link:
      'https://app.tamuva.com/events/bb8213df-5f1a-4711-810f-3197e7b00143/checkin?guestId=704566b8-c201-4f99-a6e8-ccb860e16a0e',
    pax: 1,
    phone_number: '081234567892',
    is_checked_in: false,
    check_in_offset_hours: null,
  },
  {
    invitation_slug: 'fajar-dan-aminah',
    name: 'Riko',
    category: 'Reguler',
    qr_code: '86500624-ca08-418f-a33f-9399d851753b',
    qr_link:
      'https://app.tamuva.com/events/bb8213df-5f1a-4711-810f-3197e7b00143/checkin?guestId=86500624-ca08-418f-a33f-9399d851753b',
    pax: 1,
    phone_number: '081234567893',
    is_checked_in: false,
    check_in_offset_hours: null,
  },
  {
    invitation_slug: 'fajar-dan-aminah',
    name: 'Bpk. H. Syarifudin & Istri',
    category: 'VIP',
    qr_code: 'CHK-DEMO-VIP-001',
    qr_link:
      'https://app.tamuva.com/events/bb8213df-5f1a-4711-810f-3197e7b00143/checkin?guestId=99001122-11aa-22bb-33cc-44dd55ee66ff',
    pax: 2,
    phone_number: '081234567894',
    is_checked_in: true,
    check_in_offset_hours: 3,
  },
  {
    invitation_slug: 'fajar-dan-aminah',
    name: 'Ibu Dr. Hj. Nurul Hidayati',
    category: 'VIP',
    qr_code: 'CHK-DEMO-VIP-002',
    qr_link:
      'https://app.tamuva.com/events/bb8213df-5f1a-4711-810f-3197e7b00143/checkin?guestId=aa112233-44bb-55cc-66dd-77ee88ff99aa',
    pax: 2,
    phone_number: '081234567895',
    is_checked_in: false,
    check_in_offset_hours: null,
  },
  {
    invitation_slug: 'fajar-dan-aminah',
    name: 'Raden Mas Hartono, M.M.',
    category: 'VIP',
    qr_code: 'CHK-DEMO-VIP-003',
    qr_link:
      'https://app.tamuva.com/events/bb8213df-5f1a-4711-810f-3197e7b00143/checkin?guestId=bb223344-55cc-66dd-77ee-88ff99aa00bb',
    pax: 2,
    phone_number: '081234567896',
    is_checked_in: false,
    check_in_offset_hours: null,
  },
  {
    invitation_slug: 'fajar-dan-aminah',
    name: 'Dimas Prasetyo (Sahabat)',
    category: 'Reguler',
    qr_code: 'CHK-DEMO-REG-001',
    qr_link:
      'https://app.tamuva.com/events/bb8213df-5f1a-4711-810f-3197e7b00143/checkin?guestId=cc334455-66dd-77ee-88ff-99aa00bb11cc',
    pax: 1,
    phone_number: '081234567897',
    is_checked_in: false,
    check_in_offset_hours: null,
  },
];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    // 1. Pastikan seluruh master template tersedia tanpa menghapus/menimpa template lama
    await seedMasterTemplates(queryInterface);

    // 2. Cari admin_id secara dinamis (utamakan admin@undangan.id, fallback ke admin pertama)
    const [users] = await queryInterface.sequelize.query(
      'SELECT id, email, role FROM `Users` ORDER BY id ASC'
    );
    if (!users || users.length === 0) {
      return;
    }
    const adminUser =
      users.find((u) => String(u.email || '').toLowerCase() === 'admin@undangan.id') ||
      users.find((u) => u.role === 'admin') ||
      users[0];

    // 3. Peta template_code -> template_id dari database
    const [templates] = await queryInterface.sequelize.query(
      'SELECT id, template_code FROM `templates`'
    );
    const templateIdByCode = new Map(
      (templates || []).map((t) => [String(t.template_code || '').toLowerCase(), t.id])
    );

    // 4. Insert hanya undangan demo yang slug-nya belum ada di database
    const [existingInvitations] = await queryInterface.sequelize.query(
      'SELECT id, slug FROM `invitations`'
    );
    const existingSlugs = new Set(
      (existingInvitations || []).map((inv) => String(inv.slug || '').toLowerCase())
    );

    const now = new Date();
    const newlyInsertedSlugs = new Set();
    const invitationsToInsert = [];

    for (const demoInv of DEMO_INVITATIONS) {
      const cleanSlug = demoInv.slug.toLowerCase();
      if (existingSlugs.has(cleanSlug)) {
        continue;
      }
      const templateId = templateIdByCode.get(demoInv.template_code.toLowerCase());
      if (!templateId) {
        continue;
      }

      newlyInsertedSlugs.add(cleanSlug);
      invitationsToInsert.push({
        admin_id: adminUser.id,
        template_id: templateId,
        slug: demoInv.slug,
        client_name: demoInv.client_name,
        expired_at: demoInv.expired_at,
        content_json: JSON.stringify(demoInv.content_json),
        created_at: now,
        updated_at: now,
      });
    }

    if (invitationsToInsert.length > 0) {
      await queryInterface.bulkInsert('invitations', invitationsToInsert);
    }

    // Jika tidak ada undangan demo baru yang dibuat, jangan sentuh RSVPs & Guests yang sudah ada
    if (newlyInsertedSlugs.size === 0) {
      return;
    }

    const [allInvitations] = await queryInterface.sequelize.query(
      'SELECT id, slug FROM `invitations`'
    );
    const invitationIdBySlug = new Map(
      (allInvitations || []).map((inv) => [String(inv.slug || '').toLowerCase(), inv.id])
    );

    // 5. Seed RSVPs hanya untuk undangan demo yang baru saja dibuat
    const rsvpsToInsert = DEMO_RSVPS.filter((r) =>
      newlyInsertedSlugs.has(r.invitation_slug.toLowerCase())
    )
      .map((r) => {
        const invitationId = invitationIdBySlug.get(r.invitation_slug.toLowerCase());
        if (!invitationId) return null;
        const ts = new Date(Date.now() - 3600000 * r.offsetHours);
        return {
          invitation_id: invitationId,
          guest_name: r.guest_name,
          attendance_status: r.attendance_status,
          message: r.message,
          created_at: ts,
          updated_at: ts,
        };
      })
      .filter(Boolean);

    if (rsvpsToInsert.length > 0) {
      await queryInterface.bulkInsert('rsvps', rsvpsToInsert);
    }

    // 6. Seed Guests hanya untuk undangan demo yang baru saja dibuat
    const guestsToInsert = DEMO_GUESTS.filter((g) =>
      newlyInsertedSlugs.has(g.invitation_slug.toLowerCase())
    )
      .map((g) => {
        const invitationId = invitationIdBySlug.get(g.invitation_slug.toLowerCase());
        if (!invitationId) return null;
        return {
          invitation_id: invitationId,
          name: g.name,
          category: g.category,
          qr_code: g.qr_code,
          qr_link: g.qr_link,
          pax: g.pax,
          phone_number: g.phone_number,
          is_checked_in: g.is_checked_in,
          check_in_time: g.check_in_offset_hours
            ? new Date(Date.now() - 3600000 * g.check_in_offset_hours)
            : null,
          created_at: now,
          updated_at: now,
        };
      })
      .filter(Boolean);

    if (guestsToInsert.length > 0) {
      await queryInterface.bulkInsert('guests', guestsToInsert);
    }
  },

  async down(queryInterface) {
    // Hanya hapus undangan demo berdasarkan slug spesifik (beserta tamu & RSVP-nya via FK CASCADE),
    // tanpa menyentuh undangan milik klien asli atau tabel templates.
    const demoSlugs = DEMO_INVITATIONS.map((inv) => inv.slug);
    await queryInterface.bulkDelete('invitations', { slug: demoSlugs }, {});
  },
};
