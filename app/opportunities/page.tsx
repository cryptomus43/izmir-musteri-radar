"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

type Opportunity = {
  id: number;
  source: string;
  firm: string;
  district: string;
  text: string;
  type: string;
  score: number;
  status: string;
  note: string;
  followed: boolean;
  converted: boolean;
};

export default function OpportunitiesPage() {
  const [items, setItems] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [source, setSource] = useState("Instagram");
  const [firm, setFirm] = useState("");
  const [district, setDistrict] = useState("Buca");
  const [text, setText] = useState("");
  const [type, setType] = useState("Fiyat Sorusu");
  const [score, setScore] = useState(90);
  const [status, setStatus] = useState("Sıcak");
  const [note, setNote] = useState("");

  useEffect(() => {
    loadItems();
  }, []);

  async function loadItems() {
    setLoading(true);

    const { data, error } = await supabase
      .from("opportunities_crm")
      .select("*")
      .order("id", { ascending: false });

    if (error) {
      alert(error.message);
      setLoading(false);
      return;
    }

    setItems(data || []);
    setLoading(false);
  }

  async function addItem() {
    if (!firm.trim()) return alert("Firma / kişi adı yaz.");
    if (!text.trim()) return alert("Mesaj / yorum yaz.");

    const { error } = await supabase.from("opportunities_crm").insert([
      {
        source,
        firm,
        district,
        text,
        type,
        score,
        status,
        note,
        followed: false,
        converted: false,
      },
    ]);

    if (error) {
      alert(error.message);
      return;
    }

    setFirm("");
    setText("");
    setNote("");
    setScore(90);
    loadItems();
  }

  async function deleteItem(id: number) {
    if (!confirm("Bu fırsat silinsin mi?")) return;

    const { error } = await supabase
      .from("opportunities_crm")
      .delete()
      .eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    loadItems();
  }

  async function toggleFollowed(item: Opportunity) {
    const { error } = await supabase
      .from("opportunities_crm")
      .update({ followed: !item.followed })
      .eq("id", item.id);

    if (error) {
      alert(error.message);
      return;
    }

    loadItems();
  }

  async function convertToCustomer(item: Opportunity) {
    if (item.converted) {
      alert("Bu fırsat zaten müşteriye çevrilmiş.");
      return;
    }

    const { error: customerError } = await supabase.from("customers_crm").insert([
      {
        name: item.firm,
        phone: "",
        district: item.district,
        address: "",
        service: item.type.includes("Koltuk") ? "Koltuk Yıkama" : "Halı Yıkama",
        carpet_type: "Belirtilmedi",
        status: "Bekliyor",
        note: `Fırsattan aktarıldı.\nKaynak: ${item.source}\nMesaj: ${item.text}\nSkor: ${item.score}`,
      },
    ]);

    if (customerError) {
      alert(customerError.message);
      return;
    }

    const { error } = await supabase
      .from("opportunities_crm")
      .update({ converted: true, followed: true, status: "Müşteriye Çevrildi" })
      .eq("id", item.id);

    if (error) {
      alert(error.message);
      return;
    }

    alert("Müşteri Merkezi’ne aktarıldı.");
    loadItems();
  }

  function copyMessage(item: Opportunity) {
    const msg =
      `Merhaba, ${item.district} bölgesinde halı, koltuk, yorgan, battaniye ve stor perde yıkama hizmetimiz vardır.\n\n` +
      `Ücretsiz alım-servis yapıyoruz. Fiyat ve randevu için yardımcı olabiliriz.`;

    navigator.clipboard.writeText(msg);
    alert("Mesaj kopyalandı.");
  }

  const filtered = items.filter((x) =>
    `${x.source} ${x.firm} ${x.district} ${x.text} ${x.type} ${x.status} ${x.note}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <main style={page}>
      <h1 style={{ fontSize: 42 }}>Fırsat Yönetimi</h1>
      <p style={{ color: "#cbd5e1" }}>Supabase bağlantılı sıcak müşteri fırsatları.</p>

      <nav style={menu}>
        <a style={link} href="/">Ana Panel</a>
        <a style={link} href="/dashboard">Dashboard</a>
        <a style={link} href="/competitors">Rakip Firmalar</a>
        <a style={link} href="/social-radar">Sosyal Radar</a>
        <a style={link} href="/opportunities">Fırsatlar</a>
        <a style={link} href="/customers">Müşteriler</a>
      </nav>

      <div style={cards}>
        <div style={card}><p>Toplam Fırsat</p><h1>{items.length}</h1></div>
        <div style={card}><p>Gösterilen</p><h1>{filtered.length}</h1></div>
        <div style={card}><p>Takip Edilen</p><h1>{items.filter(x => x.followed).length}</h1></div>
        <div style={card}><p>Müşteriye Çevrilen</p><h1>{items.filter(x => x.converted).length}</h1></div>
      </div>

      <div style={section}>
        <h2>Yeni Fırsat Ekle</h2>

        <select style={input} value={source} onChange={(e) => setSource(e.target.value)}>
          <option>Instagram</option>
          <option>Facebook</option>
          <option>Google</option>
          <option>TikTok</option>
          <option>X</option>
          <option>Manuel</option>
        </select>

        <input style={input} placeholder="Firma / kişi adı" value={firm} onChange={(e) => setFirm(e.target.value)} />

        <input style={input} placeholder="İlçe" value={district} onChange={(e) => setDistrict(e.target.value)} />

        <select style={input} value={type} onChange={(e) => setType(e.target.value)}>
          <option>Fiyat Sorusu</option>
          <option>Hizmet Talebi</option>
          <option>Hizmet Sorusu</option>
          <option>Şikayet / Fırsat</option>
          <option>Acil Talep</option>
        </select>

        <select style={input} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option>Çok Sıcak</option>
          <option>Sıcak</option>
          <option>Takip Et</option>
          <option>Beklemede</option>
        </select>

        <input style={input} type="number" value={score} onChange={(e) => setScore(Number(e.target.value))} />

        <textarea style={{ ...input, minHeight: 90 }} placeholder="Mesaj / yorum" value={text} onChange={(e) => setText(e.target.value)} />

        <textarea style={{ ...input, minHeight: 70 }} placeholder="Not" value={note} onChange={(e) => setNote(e.target.value)} />

        <button style={button} onClick={addItem}>Fırsatı Kaydet</button>
      </div>

      <div style={section}>
        <h2>Fırsat Ara</h2>
        <input style={input} placeholder="Kaynak, firma, ilçe, mesaj ara..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div style={section}>
        <h2>Fırsat Listesi</h2>

        {loading && <p>Yükleniyor...</p>}

        {!loading && filtered.map((item) => (
          <div key={item.id} style={box}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <h3>{item.source} • {item.firm}</h3>
              <span style={scoreBadge}>Skor: {item.score}</span>
            </div>

            <p>{item.text}</p>
            <p><b>İlçe:</b> {item.district}</p>
            <p><b>Tür:</b> {item.type}</p>
            <p><b>Durum:</b> {item.status}</p>
            <p><b>Takip:</b> {item.followed ? "Edildi" : "Edilmedi"}</p>
            <p><b>Müşteri:</b> {item.converted ? "Çevrildi" : "Çevrilmedi"}</p>
            <p><b>Not:</b> {item.note}</p>

            <button style={blueButton} onClick={() => copyMessage(item)}>Mesaj Kopyala</button>
            <button style={purpleButton} onClick={() => toggleFollowed(item)}>
              {item.followed ? "Takibi Kaldır" : "Takip Edildi"}
            </button>
            <button style={greenButton} onClick={() => convertToCustomer(item)}>Müşteriye Çevir</button>
            <button style={deleteButton} onClick={() => deleteItem(item.id)}>Sil</button>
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

const purpleButton: React.CSSProperties = {
  background: "#9333ea",
  color: "white",
  padding: "10px 14px",
  borderRadius: 8,
  border: "none",
  cursor: "pointer",
  marginRight: 8,
};

const greenButton: React.CSSProperties = {
  background: "#0d9488",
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