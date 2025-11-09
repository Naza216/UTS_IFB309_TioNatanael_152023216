// --- Import library ---
const mqtt = require("mqtt");
const mysql = require("mysql2");

// --- Konfigurasi MQTT ---
const broker = "mqtt://broker.hivemq.com:1883";
const topic = "uts_iot_satrio/sensors";

// --- Koneksi ke database MySQL ---
const db = mysql.createConnection({
  host: "localhost",
  user: "root",        // ganti sesuai konfigurasi HeidiSQL kamu
  password: "root",        // isi password kalau ada
  database: "uts_iot",
});

db.connect(err => {
  if (err) console.error("❌ Gagal konek ke DB:", err);
  else console.log("✅ Terkoneksi ke database MySQL");
});

// --- Koneksi ke broker MQTT ---
const client = mqtt.connect(broker, { clientId: "mqtt_db_subscriber_satrio" });

client.on("connect", () => {
  console.log("✅ Terhubung ke broker MQTT");
  client.subscribe(topic, err => {
    if (!err) console.log(`📡 Subscribed ke topik: ${topic}`);
  });
});

client.on("message", (topic, message) => {
  try {
    const data = JSON.parse(message.toString());
    console.log("📥 Data diterima:", data);

    const { suhu, humidity, lux, standby } = data;
    const sql = `INSERT INTO data_sensor (suhu, humidity, lux, standby) VALUES (?, ?, ?, ?)`;

    db.query(sql, [suhu, humidity, lux, standby], err => {
      if (err) console.error("❌ Gagal insert data:", err);
      else console.log("✅ Data tersimpan ke database");
    });
  } catch (error) {
    console.error("⚠️ JSON parse error:", error);
  }
});
