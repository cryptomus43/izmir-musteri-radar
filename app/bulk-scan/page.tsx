"use client";

import { useState } from "react";

type RadarItem = {
  id: number;
  source: string;
  username: string;
  district: string;
  text: string;
  matchedKeywords: string[];
  score: number;
  status: string;
  date: string;
  note: string;
};

const defaultKeywords = [
  "halı yıkama",
  "koltuk yıkama",
  "stor perde",
  "yorgan yıkama",
  "battaniye yıkama",
  "fiyat",
  "kaç para",
  "tavsiye",
  "öneri",
  "acil",
  "bugün",
  "şikayet",
  "memnun kalmadım",
  "firma arıyorum",
];

const hotWords = ["acil", "bugün", "hemen", "fiyat", "kaç para", "öneri", "tavsiye"];
const complaintWords = ["şikayet", "memnun kalmadım", "geç geldi", "kötü", "pis", "lekeli"];
const sources = ["Instagram", "Facebook", "Google", "TikTok", "X", "Şikayetvar", "Manuel"];
const districts = ["Buca", "Bornova", "Karabağlar", "Konak", "Bayraklı", "Karşıyaka", "Gaziemir", "Menderes", "Balçova"];

export default function BulkScanPage() {
  const [source, setSource] = useState("Instagram");
  const [district, setDistrict] = useState("Buca");
  const [bulkText, setBulkText] = useState("");
  const [resultCount, setResultCount] = useState(0);

  function analyzeText(input: string) {
    const lower = input.toLowerCase();
    const matched = defaultKeywords.filter((k) => lower.includes(k.toLowerCase()));

    let score = 20;
    score += matched.length * 12;

    hotWords.forEach((word) => {
      if (lower.includes(word)) score += 15;
    });

    complaintWords.forEach((word) => {
      if (lower.includes(word)) score += 20;
    });

    if (lower.includes("telefon") || lower.includes("numara")) score += 10;
    if (lower.includes("nerede") || lower.includes("yakın")) score += 10;

    if (score > 100) score = 100;

    let status = "Beklemede";
    if (score >= 90) status = "Çok Sıcak";
    else if (score >= 70) status = "Sıcak";
    else if (score >= 45) status = "Takip Et";

    return { matched, score, status };
  }

  function scanBulk() {
    const lines = bulkText
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean);

    if (!lines.length) return alert("Yorumları satır satır yapıştır.");

    const saved = localStorage.getItem("socialRadarPage");
    const oldItems: RadarItem[] = saved ? JSON.parse(saved) : [];

    const newItems: RadarItem[] = lines.map((line) => {
      const result = analyzeText(line);

      return {
        id: Date.now() + Math.floor(Math.random() * 999999),
        source,
        username: "Toplu Tarama",
        district,
        text: line,
        matchedKeywords: result.matched,
        score: result.score,
        status: result.status,
        date: new Date().toLocaleString("tr-TR"),
        note: "Toplu tarama ile eklendi.",
      };
    });

    localStorage.setItem("socialRadarPage", JSON.stringify([...newItems, ...oldItems]));
    setResultCount(newItems.length);
    alert(`${newItems.length} yorum Sosyal Radar'a aktarıldı.`);
  }

  function clearText() {
    setBulkText("");
    setResultCount(0);
  }

  return (
    <main style={page}>
      <h1 style={{ fontSize: 42 }}>Toplu Yorum Tarama</h1>
      <p style={{ color: "#cbd5e1" }}>
        Instagram, Facebook, Google veya X yorumlarını buraya satır satır yapıştır. Sistem otomatik skorlayıp Sosyal Radar'a aktarır.
      </p>

      <nav style={menu}>
        <a style={link} href="/">Ana Panel</a>
        <a style={link} href="/dashboard">Dashboard</a>
        <a style={link} href="/social-radar">Sosyal Radar</a>
        <a style={link} href="/bulk-scan">Toplu Tarama</a>
        <a style={link} href="/opportunities">Fırsatlar</a>
        <a style={link} href="/competitors">Rakip Firmalar</a>
      </nav>

      <div style={section}>
        <h2>Tarama Ayarları</h2>

        <div style={formGrid}>
          <select style={input} value={source} onChange={(e) => setSource(e.target.value)}>
            {sources.map((x) => <option key={x}>{x}</option>)}
          </select>

          <select style={input} value={district} onChange={(e) => setDistrict(e.target.value)}>
            {districts.map((x) => <option key={x}>{x}</option>)}
          </select>
        </div>
      </div>

      <div style={section}>
        <h2>Yorumları Yapıştır</h2>

        <textarea
          style={textarea}
          placeholder={`Her satıra 1 yorum yaz:\nBuca halı yıkama fiyatı ne kadar?\nKoltuk yıkama yapan var mı?\nStor perde yıkama tavsiye eder misiniz?`}
          value={bulkText}
          onChange={(e) => setBulkText(e.target.value)}
        />

        <button style={button} onClick={scanBulk}>Analiz Et ve Sosyal Radar'a Aktar</button>
        <button style={resetButton} onClick={clearText}>Temizle</button>
      </div>

      <div style={section}>
        <h2>Sonuç</h2>
        <p><b>Aktarılan Yorum:</b> {resultCount}</p>
        <p>Sonuçları görmek için <a style={{ color: "#38bdf8" }} href="/social-radar">Sosyal Radar</a> sayfasına git.</p>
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

const formGrid: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: 10,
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

const textarea: React.CSSProperties = {
  width: "100%",
  minHeight: 260,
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
  marginRight: 10,
};

const resetButton: React.CSSProperties = {
  marginTop: 20,
  background: "#7f1d1d",
  color: "white",
  padding: "14px 22px",
  borderRadius: 10,
  border: "none",
  fontSize: 16,
  cursor: "pointer",
};