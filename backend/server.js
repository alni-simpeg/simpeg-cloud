const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

// 1. READ: Ambil semua pegawai atau cari
app.get('/api/pegawai', async (req, res) => {
  try {
    const { search } = req.query;
    let query = `
      SELECT p.*, d.nama_dept 
      FROM pegawai p 
      LEFT JOIN departemen d ON p.departemen_id = d.id
    `;
    let params = [];
    if (search) {
      query += ` WHERE p.nama_lengkap ILIKE $1 OR p.nip ILIKE $1 OR p.jabatan ILIKE $1`;
      params.push(`%${search}%`);
    }
    query += ` ORDER BY p.id ASC`;
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. CREATE: Tambah pegawai baru
app.post('/api/pegawai', async (req, res) => {
  try {
    const { nip, nama_lengkap, email, no_telepon, jabatan, departemen_id, tanggal_masuk, status_aktif, gaji_pokok } = req.body;
    const result = await pool.query(
      `INSERT INTO pegawai (nip, nama_lengkap, email, no_telepon, jabatan, departemen_id, tanggal_masuk, status_aktif, gaji_pokok)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [nip, nama_lengkap, email, no_telepon, jabatan, departemen_id, tanggal_masuk, status_aktif || 'Aktif', gaji_pokok]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. UPDATE: Ubah data pegawai
app.put('/api/pegawai/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nama_lengkap, jabatan, departemen_id, status_aktif, gaji_pokok } = req.body;
    const result = await pool.query(
      `UPDATE pegawai SET nama_lengkap=$1, jabatan=$2, departemen_id=$3, status_aktif=$4, gaji_pokok=$5 WHERE id=$6 RETURNING *`,
      [nama_lengkap, jabatan, departemen_id, status_aktif, gaji_pokok, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. DELETE: Hapus pegawai
app.delete('/api/pegawai/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM pegawai WHERE id = $1', [req.params.id]);
    res.json({ message: 'Data berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Server berjalan di port ${PORT}`));
}

module.exports = app;
