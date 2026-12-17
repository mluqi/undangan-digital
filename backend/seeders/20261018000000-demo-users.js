'use strict';
const bcrypt = require('bcryptjs');

const DEMO_USERS = [
  {
    name: 'Administrator',
    email: 'admin@undangan.id',
    role: 'admin',
  },
  {
    name: 'Sarah Wedding Organizer',
    email: 'planner@undangan.id',
    role: 'admin',
  },
  {
    name: 'Ahmad Fajar',
    email: 'client@undangan.id',
    role: 'user',
  },
  {
    name: 'Dimas Anggara',
    email: 'dimas@undangan.id',
    role: 'user',
  },
  {
    name: 'Arya Saloka',
    email: 'arya@undangan.id',
    role: 'user',
  },
];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    // Ambil email yang sudah terdaftar agar tidak menghapus/menimpa akun lama
    // (menghapus user admin akan memicu ON DELETE CASCADE pada tabel invitations!)
    const [existingUsers] = await queryInterface.sequelize.query(
      'SELECT email FROM `Users`'
    );
    const existingEmails = new Set(
      (existingUsers || []).map((u) => String(u.email || '').toLowerCase())
    );

    const missingUsers = DEMO_USERS.filter(
      (u) => !existingEmails.has(u.email.toLowerCase())
    );

    if (missingUsers.length === 0) {
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);
    const now = new Date();

    const rowsToInsert = missingUsers.map((u) => ({
      name: u.name,
      email: u.email,
      password: hashedPassword,
      role: u.role,
      createdAt: now,
      updatedAt: now,
    }));

    await queryInterface.bulkInsert('Users', rowsToInsert);
  },

  async down(queryInterface, Sequelize) {
    // Hanya hapus akun demo yang tidak memiliki data undangan agar tidak memicu CASCADE delete
    const [usedAdmins] = await queryInterface.sequelize.query(
      'SELECT DISTINCT admin_id FROM `invitations` WHERE admin_id IS NOT NULL'
    );
    const protectedIds = (usedAdmins || []).map((r) => r.admin_id).filter(Boolean);

    const whereClause = {
      email: DEMO_USERS.map((u) => u.email),
    };
    if (protectedIds.length > 0) {
      whereClause.id = { [Sequelize.Op.notIn]: protectedIds };
    }

    await queryInterface.bulkDelete('Users', whereClause, {});
  },
};
