// ====== IMPORT MODULE ======
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const fs = require("fs");

// ====== KONFIGURASI SERVER ======
const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// ====== KONEKSI DATABASE ======
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "root",
  database: "uts_iot" // ganti sesuai nama database kamu
});

db.connect(err => {
  if (err) {
    console.error("❌ Gagal konek ke MySQL:", err);
  } else {
    console.log("✅ Terkoneksi ke MySQL");
  }
});

// ====== ROUTE UTAMA UNTUK AMBIL SEMUA DATA ======
app.get("/api/sensors", (req, res) => {
  const query = "SELECT * FROM data_sensor ORDER BY timestamp DESC LIMIT 50";

  db.query(query, (err, results) => {
    if (err) {
      console.error("❌ Error ambil data:", err);
      return res.status(500).json({ error: err.message });
    }

    if (!results.length) {
      return res.status(404).json({ message: "Data belum tersedia" });
    }

    // Hitung suhu min, max, dan rata-rata
    const suhuValues = results.map(r => r.suhu);
    const minSuhu = Math.min(...suhuValues);
    const maxSuhu = Math.max(...suhuValues);
    const avgSuhu = (suhuValues.reduce((a, b) => a + b, 0) / suhuValues.length).toFixed(2);

    // Format JSON rapi
    const output = {
      summary: {
        min_suhu: minSuhu,
        max_suhu: maxSuhu,
        avg_suhu: parseFloat(avgSuhu)
      },
      data: results
    };

    // Simpan ke file JSON
    fs.writeFileSync("data.json", JSON.stringify(output, null, 2));
    console.log("💾 File data.json diperbarui");

    // Kirim hasil ke browser
    res.setHeader("Content-Type", "application/json");
    res.send(JSON.stringify(output, null, 2));
  });
});

// ====== ROUTE UNTUK AMBIL DATA TERBARU ======
app.get("/api/sensors/latest", (req, res) => {
  const query = "SELECT * FROM data_sensor ORDER BY id DESC LIMIT 1";

  db.query(query, (err, results) => {
    if (err) {
      console.error("❌ Error ambil data terbaru:", err);
      return res.status(500).json({ error: err.message });
    }

    if (!results.length) {
      return res.status(404).json({ message: "Belum ada data" });
    }

    const latest = results[0];
    fs.writeFileSync("latest.json", JSON.stringify(latest, null, 2));
    console.log("💾 File latest.json diperbarui");

    res.setHeader("Content-Type", "application/json");
    res.send(JSON.stringify(latest, null, 2));
  });
});

// ====== MENJALANKAN SERVER ======
app.listen(port, () => {
  console.log(`🚀 Server berjalan di http://localhost:${port}`);
});
