"use client";

import { useState } from "react";

const keys = [
  "competitorsPage",
  "opportunitiesPage",
  "customersPage",
  "reportsPage",
  "socialRadarPage",
  "appSettings",
];

export default function BackupPage() {
  const [backupText, setBackupText] = useState("");

  function createBackup() {
    const data: any = {};

    keys.forEach((key) => {
      data[key] = localStorage.getItem(key);
    });

    setBackupText(JSON.stringify(data, null, 2));
  }

  async function copyBackup() {
    if (!backupText) return alert("Önce yedek oluştur.");
    await navigator.clipboard.writeText(backupText);
    alert("Yedek kopyalandı.");
  }

  function restoreBackup() {
    if (!backupText.trim()) return alert("Yedek metni boş.");

    try {
      const data = JSON.parse(backupText);

      keys.forEach((key) => {
        if (data[key]) {
          localStorage.setItem(key, data[key]);
        }
      });

      alert("Yedek geri yüklendi. Sayfaları yenile.");
    } catch {
      alert("Yedek metni hatalı.");
    }
  }

  function clearAll() {
    if (!confirm("Tüm sistem verileri silinsin mi?")) return;

    keys.forEach((key) => localStorage.removeItem(key));

    alert("Veriler temizlendi.");
  }

  return (
    <main style={page}>
      <h1 style={{ fontSize: 42 }}>Yedekleme Merkezi</h1>
      <p style={{ color: "#cbd5e1" }}>
        Sistemdeki tüm kayıtları yedekle veya geri yükle.
      </p>

      <nav style={menu}>
        <a style={link} href="/">Ana Panel</a>
        <a style={link} href="/dashboard">Dashboard</a>
        <a style={link} href="/competitors">Rakip Firmalar</a>
        <a style={link} href="/opportunities">Fırsatlar</a>
        <a style={link} href="/customers">Müşteriler</a>
        <a style={link} href="/reports">Raporlar</a>
        <a style={link} href="/social-radar">Sosyal Radar</a>
        <a style={link} href="/settings">Ayarlar</a>
        <a style={link} href="/backup">Yedekleme</a>
      </nav>

      <div style={section}>
        <h2>Yedek Oluştur</h2>

        <button style={button} onClick={createBackup}>
          Yedek Oluştur
        </button>

        <button style={blueButton} onClick={copyBackup}>
          Yedeği Kopyala
        </button>

        <button style={dangerButton} onClick={clearAll}>
          Tüm Verileri Sil
        </button>
      </div>

      <div style={section}>
        <h2>Yedek Metni</h2>

        <textarea
          style={textarea}
          value={backupText}
          onChange={(e) => setBackupText(e.target.value)}
          placeholder="Yedek burada oluşur veya buraya eski yedeği yapıştırırsın."
        />

        <button style={button} onClick={restoreBackup}>
          Yedeği Geri Yükle
        </button>
      </div>
    </main>
  );
}

const page: React.CSSProperties = {
  minHeight: "100vh",
  background: "#0f172a",
  color: "white",
  padding: 30,
  fontFamily: "Arial, sans-serif",
};

const menu: React.CSSProperties = {
  display: "flex",
  gap: 12,
  flexWrap: "wrap",
  marginTop: 25,
};

const link: React.CSSProperties = {
  background: "#334155",
  color: "white",
  padding: "12px 16px",
  borderRadius: 10,
  textDecoration: "none",
};

const section: React.CSSProperties = {
  background: "#1e293b",
  marginTop: 30,
  padding: 25,
  borderRadius: 16,
};

const button: React.CSSProperties = {
  marginTop: 20,
  background: "#16a34a",
  color: "white",
  padding: "14px 22px",
  borderRadius: 10,
  border: "none",
  fontSize: 16,
  cursor: "pointer",
  marginRight: 10,
};

const blueButton: React.CSSProperties = {
  marginTop: 20,
  background: "#2563eb",
  color: "white",
  padding: "14px 22px",
  borderRadius: 10,
  border: "none",
  fontSize: 16,
  cursor: "pointer",
  marginRight: 10,
};

const dangerButton: React.CSSProperties = {
  marginTop: 20,
  background: "#dc2626",
  color: "white",
  padding: "14px 22px",
  borderRadius: 10,
  border: "none",
  fontSize: 16,
  cursor: "pointer",
};

const textarea: React.CSSProperties = {
  width: "100%",
  minHeight: 350,
  padding: 14,
  borderRadius: 10,
  border: "1px solid #475569",
  background: "#0f172a",
  color: "white",
  marginTop: 10,
};