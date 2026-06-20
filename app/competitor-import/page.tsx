"use client";

import { useState } from "react";
import { supabase } from "../lib/supabaseClient";

type Row = {
  name: string;
  district: string;
  phone: string;
  website: string;
  instagram: string;
  facebook: string;
  google_link: string;
  notes: string;
};

const sampleData = `Siltem Halı Yıkama;Buca;0555 111 22 33;;;;;Rakip firma
Ege Halı Yıkama;Bornova;0555 222 33 44;;;;;Rakip firma
Temiz Eller Halı Yıkama;Karabağlar;0555 333 44 55;;;;;Rakip firma`;

export default function CompetitorImportPage() {
  const [text, setText] = useState("");
  const [preview, setPreview] = useState<Row[]>([]);
  const [loading, setLoading] = useState(false);

  function loadSample() {
    setText(sampleData);
    setPreview([]);
  }

  function clearAll() {
    setText("");
    setPreview([]);
  }

  function parseRows() {
    const lines = text
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean);

    if (!lines.length) {
      alert("Firma listesini yapıştır.");
      return;
    }

    const rows: Row[] = lines
      .map((line) => {
        const parts = line.includes("\t")
          ? line.split("\t")
          : line.includes(";")
          ? line.split(";")
          : line.split(",");

        return {
          name: parts[0]?.trim() || "",
          district: parts[1]?.trim() || "",
          phone: parts[2]?.trim() || "",
          website: parts[3]?.trim() || "",
          instagram: parts[4]?.trim() || "",
          facebook: parts[5]?.trim() || "",
          google_link: parts[6]?.trim() || "",
          notes: parts[7]?.trim() || "",
        };
      })
      .filter((x) => x.name);

    setPreview(rows);
    alert(`${rows.length} firma hazırlandı.`);
  }

  async function saveToSupabase() {
    if (!preview.length) {
      alert("Önce Önizleme Oluştur butonuna bas.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.from("competitors_crm").insert(preview);

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    alert(`${preview.length} firma Supabase'e kaydedildi.`);
    setText("");
    setPreview([]);
  }

  return (
    <main style={page}>
      <h1 style={{ fontSize: 42 }}>Toplu Rakip Firma Ekle</h1>
      <p style={{ color: "#cbd5e1" }}>
        Excel, Google veya kendi listenizdeki firmaları toplu şekilde Supabase'e aktar.
      </p>

      <nav style={menu}>
        <a style={link} href="/">Ana Panel</a>
        <a style={link} href="/dashboard">Dashboard</a>
        <a style={link} href="/competitors">Rakip Firmalar</a>
        <a style={link} href="/competitor-import">Toplu Firma Ekle</a>
        <a style={link} href="/social-radar">Sosyal Radar</a>
      </nav>

      <div style={section}>
        <h2>1. Format</h2>

        <div style={formatBox}>
          <b>Firma Adı</b>
          <b>İlçe</b>
          <b>Telefon</b>
          <b>Website</b>
          <b>Instagram</b>
          <b>Facebook</b>
          <b>Google Linki</b>
          <b>Not</b>
        </div>

        <p style={{ color: "#cbd5e1" }}>
          Her satır bir firma olacak. Alanları noktalı virgül <b>;</b> ile ayır.
        </p>

        <button style={blueButton} onClick={loadSample}>
          Örnek Veriyi Doldur
        </button>
      </div>

      <div style={section}>
        <h2>2. Firma Listesini Yapıştır</h2>

        <textarea
          style={textarea}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Siltem Halı Yıkama;Buca;0555 111 22 33;;;;;Rakip firma"
        />

        <button style={button} onClick={parseRows}>
          Önizleme Oluştur
        </button>

        <button style={blueButton} onClick={saveToSupabase} disabled={loading}>
          {loading ? "Kaydediliyor..." : "Supabase'e Kaydet"}
        </button>

        <button style={dangerButton} onClick={clearAll}>
          Temizle
        </button>
      </div>

      <div style={section}>
        <h2>3. Önizleme: {preview.length} Firma</h2>

        {preview.map((item, index) => (
          <div key={index} style={card}>
            <h3>{item.name}</h3>
            <p><b>İlçe:</b> {item.district || "Yok"}</p>
            <p><b>Telefon:</b> {item.phone || "Yok"}</p>
            <p><b>Website:</b> {item.website || "Yok"}</p>
            <p><b>Instagram:</b> {item.instagram || "Yok"}</p>
            <p><b>Facebook:</b> {item.facebook || "Yok"}</p>
            <p><b>Google:</b> {item.google_link || "Yok"}</p>
            <p><b>Not:</b> {item.notes || "Yok"}</p>
          </div>
        ))}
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

const formatBox: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
  gap: 10,
  background: "#0f172a",
  padding: 15,
  borderRadius: 12,
  marginTop: 15,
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

const card: React.CSSProperties = {
  background: "#334155",
  padding: 18,
  borderRadius: 14,
  marginTop: 15,
};