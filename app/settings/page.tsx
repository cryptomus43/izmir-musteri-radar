"use client";

import { useEffect, useState } from "react";

type Settings = {
  companyName: string;
  phone: string;
  city: string;
  defaultServiceNote: string;
  whatsappTemplate: string;
  carpetPrice: string;
  sofaPrice: string;
  curtainPrice: string;
};

const defaultSettings: Settings = {
  companyName: "Yasemin Halı Yıkama",
  phone: "",
  city: "İzmir",
  defaultServiceNote: "Ücretsiz alım-servis vardır.",
  whatsappTemplate:
    "Merhaba, İzmir bölgesinde halı, koltuk, yorgan, battaniye ve stor perde yıkama hizmetimiz vardır. Ücretsiz alım-servis yapıyoruz.",
  carpetPrice: "",
  sofaPrice: "",
  curtainPrice: "",
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>(defaultSettings);

  useEffect(() => {
    const saved = localStorage.getItem("appSettings");
    if (saved) setSettings(JSON.parse(saved));
  }, []);

  function update(key: keyof Settings, value: string) {
    setSettings({ ...settings, [key]: value });
  }

  function saveSettings() {
    localStorage.setItem("appSettings", JSON.stringify(settings));
    alert("Ayarlar kaydedildi.");
  }

  function resetSettings() {
    if (!confirm("Ayarlar sıfırlansın mı?")) return;
    setSettings(defaultSettings);
    localStorage.setItem("appSettings", JSON.stringify(defaultSettings));
  }

  return (
    <main style={page}>
      <h1 style={{ fontSize: 42 }}>Ayarlar</h1>
      <p style={{ color: "#cbd5e1" }}>
        Firma bilgileri, fiyatlar ve hazır mesaj şablonları.
      </p>

      <nav style={menu}>
        <a style={link} href="/">Ana Panel</a>
        <a style={link} href="/competitors">Rakip Firmalar</a>
        <a style={link} href="/opportunities">Fırsatlar</a>
        <a style={link} href="/customers">Müşteriler</a>
        <a style={link} href="/reports">Raporlar</a>
        <a style={link} href="/social-radar">Sosyal Radar</a>
        <a style={link} href="/settings">Ayarlar</a>
      </nav>

      <div style={section}>
        <h2>Firma Bilgileri</h2>

        <input
          style={input}
          placeholder="Firma adı"
          value={settings.companyName}
          onChange={(e) => update("companyName", e.target.value)}
        />

        <input
          style={input}
          placeholder="Telefon"
          value={settings.phone}
          onChange={(e) => update("phone", e.target.value)}
        />

        <input
          style={input}
          placeholder="Şehir"
          value={settings.city}
          onChange={(e) => update("city", e.target.value)}
        />

        <textarea
          style={{ ...input, minHeight: 90 }}
          placeholder="Servis notu"
          value={settings.defaultServiceNote}
          onChange={(e) => update("defaultServiceNote", e.target.value)}
        />
      </div>

      <div style={section}>
        <h2>Fiyat Bilgileri</h2>

        <input
          style={input}
          placeholder="Halı yıkama fiyatı / m²"
          value={settings.carpetPrice}
          onChange={(e) => update("carpetPrice", e.target.value)}
        />

        <input
          style={input}
          placeholder="Koltuk yıkama fiyatı"
          value={settings.sofaPrice}
          onChange={(e) => update("sofaPrice", e.target.value)}
        />

        <input
          style={input}
          placeholder="Stor perde yıkama fiyatı"
          value={settings.curtainPrice}
          onChange={(e) => update("curtainPrice", e.target.value)}
        />
      </div>

      <div style={section}>
        <h2>WhatsApp Hazır Mesaj</h2>

        <textarea
          style={{ ...input, minHeight: 140 }}
          value={settings.whatsappTemplate}
          onChange={(e) => update("whatsappTemplate", e.target.value)}
        />

        <button style={button} onClick={saveSettings}>
          Ayarları Kaydet
        </button>

        <button style={resetButton} onClick={resetSettings}>
          Ayarları Sıfırla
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

const input: React.CSSProperties = {
  width: "100%",
  padding: 14,
  borderRadius: 10,
  border: "1px solid #475569",
  background: "#0f172a",
  color: "white",
  marginTop: 10,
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
};

const resetButton: React.CSSProperties = {
  marginTop: 20,
  marginLeft: 12,
  background: "#7f1d1d",
  color: "white",
  padding: "14px 22px",
  borderRadius: 10,
  border: "none",
  fontSize: 16,
  cursor: "pointer",
};