require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

const departments = [
  { code: 'IT', name: 'Teknologi Informasi' },
  { code: 'HR', name: 'Sumber Daya Manusia' },
  { code: 'FIN', name: 'Keuangan & Akuntansi' },
  { code: 'OPS', name: 'Operasional' },
  { code: 'MKT', name: 'Pemasaran' }
];

const roles = ['Staff', 'Senior Staff', 'Supervisor', 'Analyst', 'Coordinator'];
const firstNames = ['Budi', 'Siti', 'Andi', 'Dewi', 'Rizky', 'Putri', 'Agus', 'Maya', 'Fajar', 'Lina'];
const lastNames = ['Santoso', 'Wijaya', 'Kusuma', 'Lestari', 'Pratama', 'Hidayat', 'Nugroho', 'Rahmawati', 'Setiawan', 'Utami'];

async function seed() {
  for (const d of departments) {
    await pool.query(
      `INSERT INTO departemen (kode_dept, nama_dept) VALUES ($1, $2) ON CONFLICT (kode_dept) DO NOTHING`,
      [d.code, d.name]
    );
  }

  const deptRows = await pool.query(`SELECT id FROM departemen ORDER BY id ASC`);
  const deptIds = deptRows.rows.map(r => r.id);

  for (let i = 1; i <= 50; i++) {
    const nip = `PEG${String(i).padStart(4, '0')}`;
    const nama = `${firstNames[i % firstNames.length]} ${lastNames[Math.floor(i / 2) % lastNames.length]} ${i}`;
    const email = `pegawai${i}@simpeg-cloud.id`;
    const telepon = `08123456${String(100 + i).padStart(3, '0')}`;
    const jabatan = roles[i % roles.length];
    const deptId = deptIds[i % deptIds.length];
    const tanggalMasuk = `2022-${String((i % 12) + 1).padStart(2, '0')}-15`;
    const status = i % 10 === 0 ? 'Cuti' : 'Aktif';
    const gaji = 4500000 + (i % 6) * 750000;

    await pool.query(
      `INSERT INTO pegawai (nip, nama_lengkap, email, no_telepon, jabatan, departemen_id, tanggal_masuk, status_aktif, gaji_pokok)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (nip) DO NOTHING`,
      [nip, nama, email, telepon, jabatan, deptId, tanggalMasuk, status, gaji]
    );
  }

  console.log('Berhasil mengisi 50 data pegawai.');
  await pool.end();
}

seed().catch(console.error);
