"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabaseClient";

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

const keywords = [
  "halı yıkama", "koltuk yıkama", "stor perde", "yorgan yıkama",
  "battaniye yıkama", "fiyat", "kaç para", "tavsiye", "öneri",
  "acil", "bugün", "şikayet", "memnun kalmadım", "firma arıyorum"
];

const hotWords = ["acil", "bugün", "hemen", "fiyat", "kaç para", "öneri", "tavsiye"];
const badWords = ["şikayet", "memnun kalmadım", "geç geldi", "kötü", "pis", "lekeli"];

const sources = ["Instagram", "Facebook", "Google", "TikTok", "X", "Şikayetvar", "Manuel"];
const districts = ["Buca", "Bornova", "Karabağlar", "Konak", "Bayraklı", "Karşıyaka", "Gaziemir", "Menderes", "Balçova"];

export default function SocialRadarPage() {
  const [items, setItems] = useState<RadarItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [source, setSource] = useState("Instagram");
  const [district, setDistrict] = useState("Buca");
  const [username, setUsername] = useState("");
  const [text, setText] = useState("");
  const [bulkText, setBulkText] = useState("");

  useEffect(() => {
    loadRadar();
  }, []);

  async function loadRadar() {
    setLoading(true);

    const { data, error } = await supabase
      .from("social_radar")
      .select("*")
      .order("id", { ascending: false });

    if (error) {
      alert(error.message);
      setLoading(false);
      return;
    }

    setItems(
      (data || []).map((x: any) => ({
        id: x.id,
        source: x.source || "",
        username: x.username || "",
        district: x.district || "",
        text: x.text || "",
        matchedKeywords: x.matched_keywords || [],
        score: x.score || 0,
        status: x.status || "Beklemede",
        date: x.created_at || "",
        note: x.note || "",
      }))
    );

    setLoading(false);
  }

  function analyze(input: string) {
    const lower = input.toLowerCase();
    const matched = keywords.filter((k) => lower.includes(k));

    let score = 20 + matched.length * 12;

    hotWords.forEach((w) => {
      if (lower.includes(w)) score += 15;
    });

    badWords.forEach((w) => {
      if (lower.includes(w)) score += 20;
    });

    if (lower.includes("telefon") || lower.includes("numara")) score += 10;
    if (lower.includes("nerede") || lower.includes("yakın")) score += 10;

    score = Math.min(score, 100);

    let status = "Beklemede";
    if (score >= 90) status = "Çok Sıcak";
    else if (score >= 70) status = "Sıcak";
    else if (score >= 45) status = "Takip Et";

    return { matched, score, status };
  }

  async function addSingle() {
    if (!text.trim()) return alert("Yorum yaz.");

    const result = analyze(text);

    const { error } = await supabase.from("social_radar").insert([
      {
        source,
        username: username.trim() || "Bilinmiyor",
        district,
        text: text.trim(),
        matched_keywords: result.matched,
        score: result.score,
        status: result.status,
        note: "",
      },
    ]);

    if (error) return alert(error.message);

    setText("");
    setUsername("");
    loadRadar();
  }

  async function addBulk() {
    const lines = bulkText
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean);

    if (!lines.length) return alert("Yorumları satır satır yapıştır.");

    const rows = lines.map((line) => {
      const result = analyze(line);

      return {
        source,
        username: "Toplu Tarama",
        district,
        text: line,
        matched_keywords: result.matched,
        score: result.score,
        status: result.status,
        note: "Toplu tarama ile eklendi.",
      };
    });

    const { error } = await supabase.from("social_radar").insert(rows);

    if (error) return alert(error.message);

    setBulkText("");
    alert(`${rows.length} yorum kaydedildi.`);
    loadRadar();
  }

  async function deleteItem(id: number) {
    if (!confirm("Silinsin mi?")) return;

    const { error } = await supabase.from("social_radar").delete().eq("id", id);

    if (error) return alert(error.message);

    loadRadar();
  }

  async function convertToOpportunity(item: RadarItem) {
    const { error } = await supabase.from("opportunities_crm").insert([
      {
        source: item.source,
        firm: item.username,
        district: item.district,
        text: item.text,
        type: item.matchedKeywords.includes("fiyat") ? "Fiyat Sorusu" : "Hizmet Talebi",
        score: item.score,
        status: item.status,
        note: `Sosyal Radar'dan aktarıldı.\nKelimeler: ${item.matchedKeywords.join(", ")}`,
        followed: false,
        converted: false,
      },
    ]);

    if (error) return alert(error.message);

    alert("Fırsatlara aktarıldı.");
  }

  function copyMessage(item: RadarItem) {
    const msg =
      `Merhaba, ${item.district} bölgesinde halı, koltuk, yorgan, battaniye ve stor perde yıkama hizmetimiz vardır.\n\n` +
      `Ücretsiz alım-servis yapıyoruz. Fiyat ve randevu için yardımcı olabiliriz.`;

    navigator.clipboard.writeText(msg);
    alert("Mesaj kopyalandı.");
  }

  const filtered = useMemo(() => {
    const q = search.toLowerCase();

    return items.filter((x) =>
      `${x.source} ${x.username} ${x.district} ${x.text} ${x.status} ${x.matchedKeywords.join(" ")}`
        .toLowerCase()
        .includes(q)
    );
  }, [items, search]);

  return (
    <main style={page}>
      <h1 style={{ fontSize: 42 }}>Sosyal Radar</h1>
      <p style={{ color: "#cbd5e1" }}>
        Yorumları gir, sistem skoru versin, sıcak olanları fırsata çevir, mesajı kopyala.
      </p>

      <nav style={menu}>
        <a style={link} href="/dashboard">Dashboard</a>
        <a style={link} href="/competitors">Rakip Firmalar</a>
        <a style={link} href="/social-radar">Sosyal Radar</a>
        <a style={link} href="/opportunities">Fırsatlar</a>
      </nav>

      <div style={cards}>
        <div style={card}><p>Toplam</p><h1>{items.length}</h1></div>
        <div style={card}><p>Gösterilen</p><h1>{filtered.length}</h1></div>
        <div style={card}><p>Çok Sıcak</p><h1>{items.filter(x => x.status === "Çok Sıcak").length}</h1></div>
        <div style={card}><p>Sıcak</p><h1>{items.filter(x => x.status === "Sıcak").length}</h1></div>
      </div>

      <div style={section}>
        <h2>Yeni Yorum Ekle</h2>

        <select style={input} value={source} onChange={(e) => setSource(e.target.value)}>
          {sources.map((x) => <option key={x}>{x}</option>)}
        </select>

        <select style={input} value={district} onChange={(e) => setDistrict(e.target.value)}>
          {districts.map((x) => <option key={x}>{x}</option>)}
        </select>

        <input
          style={input}
          placeholder="@kullanıcı / kişi adı"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <textarea
          style={{ ...input, minHeight: 100 }}
          placeholder="Yorum / mesaj"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />

        <button style={button} onClick={addSingle}>Analiz Et ve Kaydet</button>
      </div>

      <div style={section}>
        <h2>Toplu Yorum Yapıştır</h2>

        <textarea
          style={{ ...input, minHeight: 180 }}
          placeholder={"Her satıra 1 yorum:\nBuca halı yıkama fiyatı ne kadar?\nKoltuk yıkama tavsiye eder misiniz?"}
          value={bulkText}
          onChange={(e) => setBulkText(e.target.value)}
        />

        <button style={button} onClick={addBulk}>Toplu Analiz Et ve Kaydet</button>
      </div>

      <div style={section}>
        <h2>Radar Ara</h2>

        <input
          style={input}
          placeholder="Kaynak, ilçe, yorum, kelime ara..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div style={section}>
        <h2>Sosyal Radar Akışı</h2>

        {loading && <p>Yükleniyor...</p>}

        {!loading && filtered.map((item) => (
          <div key={item.id} style={box}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <h3>{item.source} • {item.username}</h3>
              <span style={scoreBadge}>Skor: {item.score}</span>
            </div>

            <p>{item.text}</p>
            <p><b>İlçe:</b> {item.district}</p>
            <p><b>Durum:</b> {item.status}</p>
            <p><b>Kelimeler:</b> {item.matchedKeywords.join(", ") || "Yok"}</p>

            <button style={blueButton} onClick={() => convertToOpportunity(item)}>
              Fırsata Çevir
            </button>

            <button style={greenButton} onClick={() => copyMessage(item)}>
              Mesaj Kopyala
            </button>

            <button style={deleteButton} onClick={() => deleteItem(item.id)}>
              Sil
            </button>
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

const cards: React.CSSProperties = {
  display: "flex",
  gap: 20,
  marginTop: 30,
  flexWrap: "wrap",
};

const card: React.CSSProperties = {
  background: "#1e293b",
  padding: 20,
  borderRadius: 16,
  width: 190,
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

const box: React.CSSProperties = {
  background: "#334155",
  padding: 18,
  borderRadius: 14,
  marginTop: 14,
};

const scoreBadge: React.CSSProperties = {
  background: "#16a34a",
  padding: "8px 12px",
  borderRadius: 10,
  height: 34,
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

const blueButton: React.CSSProperties = {
  background: "#2563eb",
  color: "white",
  padding: "10px 14px",
  borderRadius: 8,
  border: "none",
  cursor: "pointer",
  marginRight: 8,
};

const greenButton: React.CSSProperties = {
  background: "#16a34a",
  color: "white",
  padding: "10px 14px",
  borderRadius: 8,
  border: "none",
  cursor: "pointer",
  marginRight: 8,
};

const deleteButton: React.CSSProperties = {
  background: "#dc2626",
  color: "white",
  padding: "10px 14px",
  borderRadius: 8,
  border: "none",
  cursor: "pointer",
};