const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const demoUsersSeeder = require('../seeders/20261018000000-demo-users');
const demoContentSeeder = require('../seeders/20261018000001-demo-content');
const masterTemplatesSeeder = require('../seeders/20261216000001-master-templates');

function createFakeQueryInterface(initialState = {}) {
  const db = {
    Users: [...(initialState.Users || [])],
    templates: [...(initialState.templates || [])],
    invitations: [...(initialState.invitations || [])],
    rsvps: [...(initialState.rsvps || [])],
    guests: [...(initialState.guests || [])],
  };

  let nextId = 100;
  const bulkDeletes = [];
  const bulkInserts = [];

  return {
    db,
    bulkDeletes,
    bulkInserts,
    async describeTable(tableName) {
      if (tableName === 'templates') {
        return {
          id: {},
          template_code: {},
          name: {},
          thumbnail_url: {},
          is_active: {},
          default_content_json: {},
        };
      }
      return {};
    },
    sequelize: {
      async query(sql) {
        if (sql.includes('FROM `Users`')) {
          return [[...db.Users]];
        }
        if (sql.includes('FROM `templates`')) {
          return [[...db.templates]];
        }
        if (sql.includes('DISTINCT template_id FROM `invitations`')) {
          return [db.invitations.map((i) => ({ template_id: i.template_id }))];
        }
        if (sql.includes('DISTINCT admin_id FROM `invitations`')) {
          return [db.invitations.map((i) => ({ admin_id: i.admin_id }))];
        }
        if (sql.includes('FROM `invitations`')) {
          return [[...db.invitations]];
        }
        return [[]];
      },
    },
    async bulkInsert(tableName, rows) {
      bulkInserts.push({ tableName, rows });
      for (const row of rows) {
        assert.equal(
          Object.prototype.hasOwnProperty.call(row, 'id'),
          false,
          `Seeder should not hardcode primary key id on ${tableName}`
        );
        db[tableName].push({ id: nextId++, ...row });
      }
    },
    async bulkDelete(tableName, where) {
      bulkDeletes.push({ tableName, where });
    },
  };
}

describe('Non-destructive & Idempotent Backend Seeders Suite', () => {
  it('masterTemplatesSeeder inserts only missing templates without calling bulkDelete or touching existing templates', async () => {
    const qi = createFakeQueryInterface({
      templates: [
        {
          id: 7,
          template_code: 'mildness',
          name: 'Custom Mildness Edited By Admin',
          default_content_json: '{"custom":true}',
        },
      ],
    });

    await masterTemplatesSeeder.up(qi);

    assert.equal(qi.bulkDeletes.length, 0);
    const mildnessRows = qi.db.templates.filter((t) => t.template_code === 'mildness');
    assert.equal(mildnessRows.length, 1);
    assert.equal(mildnessRows[0].name, 'Custom Mildness Edited By Admin');

    const maroonRows = qi.db.templates.filter((t) => t.template_code === 'maroon-songket');
    assert.equal(maroonRows.length, 1);

    // Re-running is completely a no-op
    const insertCountAfterFirstRun = qi.bulkInserts.length;
    await masterTemplatesSeeder.up(qi);
    assert.equal(qi.bulkInserts.length, insertCountAfterFirstRun);
  });

  it('demoUsersSeeder and demoContentSeeder never overwrite existing users or client invitations and are idempotent', async () => {
    const qi = createFakeQueryInterface({
      Users: [
        {
          id: 42,
          name: 'Existing Production Admin',
          email: 'admin@undangan.id',
          password: 'prod-hashed-password',
          role: 'admin',
        },
      ],
      templates: [
        {
          id: 10,
          template_code: 'mildness',
          name: 'Mildness Custom',
        },
      ],
      invitations: [
        {
          id: 501,
          admin_id: 42,
          template_id: 10,
          slug: 'klien-asli-budi-sari',
          client_name: 'Pernikahan Budi & Sari',
        },
        {
          id: 502,
          admin_id: 42,
          template_id: 10,
          slug: 'fajar-dan-aminah',
          client_name: 'Fajar & Aminah (Sudah Diedit Admin)',
        },
      ],
      guests: [
        {
          id: 900,
          invitation_id: 501,
          name: 'Tamu Klien Asli',
          qr_code: 'REAL-CLIENT-QR',
        },
      ],
    });

    await demoUsersSeeder.up(qi);
    await demoContentSeeder.up(qi);

    // Zero bulkDelete calls during up()
    assert.equal(qi.bulkDeletes.length, 0);

    // Production admin password & ID are untouched
    const admins = qi.db.Users.filter((u) => u.email === 'admin@undangan.id');
    assert.equal(admins.length, 1);
    assert.equal(admins[0].id, 42);
    assert.equal(admins[0].password, 'prod-hashed-password');

    // Existing client invitation & edited demo invitation are untouched
    const realClientInv = qi.db.invitations.find((i) => i.slug === 'klien-asli-budi-sari');
    assert.ok(realClientInv);
    const existingDemoInv = qi.db.invitations.filter((i) => i.slug === 'fajar-dan-aminah');
    assert.equal(existingDemoInv.length, 1);
    assert.equal(existingDemoInv[0].client_name, 'Fajar & Aminah (Sudah Diedit Admin)');

    // Guests for existing fajar-dan-aminah were NOT duplicated/re-inserted, and real client guest remains intact
    assert.equal(
      qi.db.guests.filter((g) => g.invitation_id === 502).length,
      0
    );
    assert.equal(
      qi.db.guests.filter((g) => g.qr_code === 'REAL-CLIENT-QR').length,
      1
    );

    // Running both seeders a second time inserts zero rows
    const insertsBeforeSecondRun = qi.bulkInserts.length;
    await demoUsersSeeder.up(qi);
    await demoContentSeeder.up(qi);
    assert.equal(qi.bulkInserts.length, insertsBeforeSecondRun);
  });
});
