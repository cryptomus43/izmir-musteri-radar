"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

type Customer = {
  id: number;
  name: string;
  phone: string;
  district: string;
  address: string;
  service: string;
  carpet_type: string;
  status: string;
  note: string;
  created_at: string;
};

export default function CustomersPage() {
  const [items, setItems] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("Buca");
  const [address, setAddress] = useState("");
  const [service, setService] = useState("Halı Yıkama");
  const [carpetType, setCarpetType] = useState("Belirtilmedi");
  const [status, setStatus] = useState("Bekliyor");
  const [note, setNote] = useState("");

  useEffect(() => {
    loadCustomers();
  }, []);

  async function loadCustomers() {
    setLoading(true);

    const { data, error } = await supabase
      .from("customers_crm")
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

  async function addCustomer() {
    if (!name.trim()) return alert("Müşteri adı yaz.");

    const { error } = await supabase.from("customers_crm").insert([
      {
        name,
        phone,
        district,
        address,
        service,
        carpet_type: carpetType,
        status,
        note,
      },
    ]);

    if (error) {
      alert(error.message);
      return;
    }

    setName("");
    setPhone("");
    setAddress("");
    setNote("");
    setStatus("Bekliyor");

    loadCustomers();
  }

  async function deleteCustomer(id: number) {
    if (!confirm("Müşteri silinsin mi?")) return;

    const { error } = await supabase
      .from("customers_crm")
      .delete()
      .eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    loadCustomers();
  }

  async function updateStatus(item: Customer, newStatus: string) {
    const { error } = await supabase
      .from("customers_crm")
      .update({ status: newStatus })
      .eq("id", item.id);

    if (error) {
      alert(error.message);
      return;
    }

    loadCustomers();
  }

  function copyWhatsapp(item: Customer) {
    const message =
      `Merhaba ${item.name}, ${item.district} bölgesinde ${item.service} hizmetimiz vardır.\n\n` +
      `Ücretsiz alım-servis yapıyoruz. Fiyat ve randevu için yardımcı olabiliriz.`;

    navigator.clipboard.writeText(message);
    alert("WhatsApp mesajı kopyalandı.");
  }

  const filtered = items.filter((x) =>
    `${x.name} ${x.phone} ${x.district} ${x.address} ${x.service} ${x.carpet_type} ${x.status} ${x.note}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <main style={page}>
      <h1 style={{ fontSize: 42 }}>Müşteri Merkezi</h1>
      <p style={{ color: "#cbd5e1" }}>Supabase bağlantılı müşteri takip sistemi.</p>

      <nav style={menu}>
        <a style={link} href="/">Ana Panel</a>
        <a style={link} href="/dashboard">Dashboard</a>
        <a style={link} href="/competitors">Rakip Firmalar</a>
        <a style={link} href="/social-radar">Sosyal Radar</a>
        <a style={link} href="/opportunities">Fırsatlar</a>
        <a style={link} href="/customers">Müşteriler</a>
      </nav>

      <div style={cards}>
        <div style={card}><p>Toplam Müşteri</p><h1>{items.length}</h1></div>
        <div style={card}><p>Gösterilen</p><h1>{filtered.length}</h1></div>
        <div style={card}><p>Bekleyen</p><h1>{items.filter(x => x.status === "Bekliyor").length}</h1></div>
        <div style={card}><p>Teklif Verildi</p><h1>{items.filter(x => x.status === "Teklif Verildi").length}</h1></div>
      </div>

      <div style={section}>
        <h2>Yeni Müşteri Ekle</h2>

        <input style={input} placeholder="Müşteri adı" value={name} onChange={(e) => setName(e.target.value)} />
        <input style={input} placeholder="Telefon" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <input style={input} placeholder="İlçe" value={district} onChange={(e) => setDistrict(e.target.value)} />
        <input style={input} placeholder="Adres" value={address} onChange={(e) => setAddress(e.target.value)} />

        <select style={input} value={service} onChange={(e) => setService(e.target.value)}>
          <option>Halı Yıkama</option>
          <option>Koltuk Yıkama</option>
          <option>Yorgan Yıkama</option>
          <option>Battaniye Yıkama</option>
          <option>Stor Perde Yıkama</option>
        </select>

        <select style={input} value={carpetType} onChange={(e) => setCarpetType(e.target.value)}>
          <option>Belirtilmedi</option>
          <option>Makine Halısı</option>
          <option>Hereke Halı</option>
          <option>İpek Halı</option>
          <option>El Dokuma Halı</option>
          <option>Bambu Halı</option>
        </select>

        <select style={input} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option>Bekliyor</option>
          <option>Arandı</option>
          <option>Teklif Verildi</option>
          <option>Randevu Alındı</option>
          <option>İş Tamamlandı</option>
          <option>İptal</option>
        </select>

        <textarea
          style={{ ...input, minHeight: 90 }}
          placeholder="Not"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        <button style={button} onClick={addCustomer}>Müşteri Kaydet</button>
      </div>

      <div style={section}>
        <h2>Müşteri Ara</h2>
        <input
          style={input}
          placeholder="Ad, telefon, ilçe, hizmet, durum ara..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div style={section}>
        <h2>Müşteri Listesi</h2>

        {loading && <p>Yükleniyor...</p>}

        {!loading && filtered.map((item) => (
          <div key={item.id} style={box}>
            <h3>{item.name}</h3>
            <p><b>Telefon:</b> {item.phone}</p>
            <p><b>İlçe:</b> {item.district}</p>
            <p><b>Adres:</b> {item.address}</p>
            <p><b>Hizmet:</b> {item.service}</p>
            <p><b>Halı Türü:</b> {item.carpet_type}</p>
            <p><b>Durum:</b> {item.status}</p>
            <p><b>Not:</b> {item.note}</p>

            <select
              style={input}
              value={item.status}
              onChange={(e) => updateStatus(item, e.target.value)}
            >
              <option>Bekliyor</option>
              <option>Arandı</option>
              <option>Teklif Verildi</option>
              <option>Randevu Alındı</option>
              <option>İş Tamamlandı</option>
              <option>İptal</option>
            </select>

            <button style={greenButton} onClick={() => copyWhatsapp(item)}>WhatsApp Mesajı Kopyala</button>
            <button style={deleteButton} onClick={() => deleteCustomer(item.id)}>Sil</button>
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

const greenButton: React.CSSProperties = {
  background: "#16a34a",
  color: "white",
  padding: "10px 14px",
  borderRadius: 8,
  border: "none",
  cursor: "pointer",
  marginRight: 8,
  marginTop: 10,
};

const deleteButton: React.CSSProperties = {
  background: "#dc2626",
  color: "white",
  padding: "10px 14px",
  borderRadius: 8,
  border: "none",
  cursor: "pointer",
  marginTop: 10,
};