CREATE TABLE IF NOT EXISTS departemen (
    id SERIAL PRIMARY KEY,
    kode_dept VARCHAR(20) UNIQUE NOT NULL,
    nama_dept VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS pegawai (
    id SERIAL PRIMARY KEY,
    nip VARCHAR(30) UNIQUE NOT NULL,
    nama_lengkap VARCHAR(120) NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    no_telepon VARCHAR(25),
    jabatan VARCHAR(80) NOT NULL,
    departemen_id INT REFERENCES departemen(id) ON DELETE SET NULL,
    tanggal_masuk DATE NOT NULL,
    status_aktif VARCHAR(20) DEFAULT 'Aktif',
    gaji_pokok NUMERIC(12,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
