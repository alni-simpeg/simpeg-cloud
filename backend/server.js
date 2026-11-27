require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { Pool } = require('pg');

const app = express();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

app.get('/api/pegawai', async (req, res) => {
  try {
    const { search = '' } = req.query;
    const result = await pool.query(
      `SELECT p.*, d.nama_dept
       FROM pegawai p
       LEFT JOIN departemen d ON p.departemen_id = d.id
       WHERE p.nama_lengkap ILIKE $1 OR p.nip ILIKE $1 OR p.jabatan ILIKE $1
       ORDER BY p.id ASC`,
      [`%${search}%`]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/pegawai', async (req, res) => {
  try {
    const { nip, nama_lengkap, email, no_telepon, jabatan, departemen_id, tanggal_masuk, status_aktif, gaji_pokok } = req.body;
    const result = await pool.query(
      `INSERT INTO pegawai (nip, nama_lengkap, email, no_telepon, jabatan, departemen_id, tanggal_masuk, status_aktif, gaji_pokok)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [nip, nama_lengkap, email, no_telepon, jabatan, departemen_id, tanggal_masuk, status_aktif, gaji_pokok]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/pegawai/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nama_lengkap, jabatan, departemen_id, status_aktif, gaji_pokok } = req.body;
    const result = await pool.query(
      `UPDATE pegawai SET nama_lengkap=$1, jabatan=$2, departemen_id=$3, status_aktif=$4, gaji_pokok=$5
       WHERE id=$6 RETURNING *`,
      [nama_lengkap, jabatan, departemen_id, status_aktif, gaji_pokok, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/pegawai/:id', async (req, res) => {
  try {
    await pool.query(`DELETE FROM pegawai WHERE id=$1`, [req.params.id]);
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server berjalan di port ${PORT}`));
