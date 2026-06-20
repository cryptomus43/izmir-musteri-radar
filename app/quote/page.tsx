"use client";

import { useEffect, useMemo, useState } from "react";

type Quote = {
  id: number;
  customerName: string;
  phone: string;
  district: string;
  service: string;
  quantity: number;
  unitPrice: number;
  total: number;
  note: string;
  date: string;
};

const defaultQuotes: Quote[] = [];

const districts = ["Buca", "Bornova", "Karabağlar", "Konak", "Bayraklı", "Karşıyaka", "Gaziemir", "Menderes", "Balçova"];

const services = [
  "Halı Yıkama",
  "Koltuk Yıkama",
  "Yorgan Yıkama",
  "Battaniye Yıkama",
  "Stor Perde Yıkama",
];

export default function QuotePage() {
  const [quotes, setQuotes] = useState<Quote[]>(defaultQuotes);
  const [search, setSearch] = useState("");

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("Buca");
  const [service, setService] = useState("Halı Yıkama");
  const [quantity, setQuantity] = useState(1);
  const [unitPrice, setUnitPrice] = useState(100);
  const [note, setNote] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("quotesPage");
    if (saved) setQuotes(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("quotesPage", JSON.stringify(quotes));
  }, [quotes]);

  const total = quantity * unitPrice;

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return quotes.filter((x) =>
      `${x.customerName} ${x.phone} ${x.district} ${x.service} ${x.note}`
        .toLowerCase()
        .includes(q)
    );
  }, [quotes, search]);

  function saveQuote() {
    if (!customerName.trim()) return alert("Müşteri adı yaz.");
    if (!phone.trim()) return alert("Telefon yaz.");

    const item: Quote = {
      id: Date.now(),
      customerName: customerName.trim(),
      phone: phone.trim(),
      district,
      service,
      quantity: Number(quantity),
      unitPrice: Number(unitPrice),
      total,
      note: note.trim(),
      date: new Date().toLocaleString("tr-TR"),
    };

    setQuotes([item, ...quotes]);

    setCustomerName("");
    setPhone("");
    setQuantity(1);
    setUnitPrice(100);
    setNote("");
  }

  function deleteQuote(id: number) {
    if (!confirm("Bu teklifi silmek istiyor musun?")) return;
    setQuotes(quotes.filter((x) => x.id !== id));
  }

  function makeWhatsapp(item: Quote) {
    const cleanPhone = item.phone.replace(/\D/g, "");
    const message =
      `Merhaba ${item.customerName},\n\n` +
      `${item.district} bölgesi için ${item.service} teklifiniz:\n` +
      `Miktar: ${item.quantity}\n` +
      `Birim fiyat: ${item.unitPrice} TL\n` +
      `Toplam: ${item.total} TL\n\n` +
      `Ücretsiz alım-servis vardır.\n` +
      `Randevu için yardımcı olabiliriz.`;

    const url = `https://wa.me/90${cleanPhone.replace(/^0/, "")}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  }

  function convertToCustomer(item: Quote) {
    const saved = localStorage.getItem("customersPage");
    const customers = saved ? JSON.parse(saved) : [];

    const newCustomer = {
      id: Date.now(),
      name: item.customerName,
      phone: item.phone,
      district: item.district,
      address: "",
      service: item.service,
      carpetType: "Belirtilmedi",
      status: "Teklif Verildi",
      note: `Teklif kaydından oluşturuldu.\nToplam teklif: ${item.total} TL\nNot: ${item.note}`,
      createdAt: new Date().toLocaleString("tr-TR"),
    };

    localStorage.setItem("customersPage", JSON.stringify([newCustomer, ...customers]));
    alert("Müşteri Merkezi'ne aktarıldı.");
  }

  function resetAll() {
    if (!confirm("Teklif listesini sıfırlamak istiyor musun?")) return;
    setQuotes(defaultQuotes);
  }

  const totalRevenue = filtered.reduce((sum, x) => sum + x.total, 0);

  return (
    <main style={page}>
      <h1 style={{ fontSize: 42 }}>Teklif Merkezi</h1>
      <p style={{ color: "#cbd5e1" }}>
        Müşteriye hızlı fiyat hesapla, WhatsApp teklifi oluştur ve müşteriye çevir.
      </p>

      <nav style={menu}>
        <a style={link} href="/">Ana Panel</a>
        <a style={link} href="/dashboard">Dashboard</a>
        <a style={link} href="/competitors">Rakip Firmalar</a>
        <a style={link} href="/opportunities">Fırsatlar</a>
        <a style={link} href="/customers">Müşteriler</a>
        <a style={link} href="/reports">Raporlar</a>
        <a style={link} href="/social-radar">Sosyal Radar</a>
        <a style={link} href="/quote">Teklif</a>
        <a style={link} href="/backup">Yedekleme</a>
      </nav>

      <div style={cards}>
        <div style={card}><p>Toplam Teklif</p><h1>{quotes.length}</h1></div>
        <div style={card}><p>Gösterilen</p><h1>{filtered.length}</h1></div>
        <div style={card}><p>Tahmini Toplam</p><h1>{totalRevenue} ₺</h1></div>
      </div>

      <div style={section}>
        <h2>Yeni Teklif Oluştur</h2>

        <div style={formGrid}>
          <input style={input} placeholder="Müşteri adı" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
          <input style={input} placeholder="Telefon" value={phone} onChange={(e) => setPhone(e.target.value)} />

          <select style={input} value={district} onChange={(e) => setDistrict(e.target.value)}>
            {districts.map((x) => <option key={x}>{x}</option>)}
          </select>

          <select style={input} value={service} onChange={(e) => setService(e.target.value)}>
            {services.map((x) => <option key={x}>{x}</option>)}
          </select>

          <input style={input} type="number" min={1} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
          <input style={input} type="number" min={0} value={unitPrice} onChange={(e) => setUnitPrice(Number(e.target.value))} />
        </div>

        <textarea
          style={{ ...input, minHeight: 90 }}
          placeholder="Teklif notu"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        <div style={totalBox}>
          <h2>Toplam: {total} ₺</h2>
        </div>

        <button style={button} onClick={saveQuote}>Teklifi Kaydet</button>
        <button style={resetButton} onClick={resetAll}>Teklifleri Sıfırla</button>
      </div>

      <div style={section}>
        <h2>Teklif Ara</h2>
        <input
          style={input}
          placeholder="Müşteri, telefon, ilçe, hizmet ara..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div style={section}>
        <h2>Teklif Listesi</h2>

        {filtered.map((item) => (
          <div key={item.id} style={quoteBox}>
            <div>
              <h3>{item.customerName}</h3>
              <p><b>Telefon:</b> {item.phone}</p>
              <p><b>İlçe:</b> {item.district}</p>
              <p><b>Hizmet:</b> {item.service}</p>
              <p><b>Miktar:</b> {item.quantity}</p>
              <p><b>Birim Fiyat:</b> {item.unitPrice} ₺</p>
              <p><b>Toplam:</b> {item.total} ₺</p>
              <p><b>Tarih:</b> {item.date}</p>
              <p><b>Not:</b> {item.note || "Yok"}</p>

              <button style={whatsappButton} onClick={() => makeWhatsapp(item)}>
                WhatsApp Teklif Gönder
              </button>

              <button style={blueButton} onClick={() => convertToCustomer(item)}>
                Müşteriye Çevir
              </button>

              <button style={deleteButton} onClick={() => deleteQuote(item.id)}>
                Sil
              </button>
            </div>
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

const totalBox: React.CSSProperties = {
  background: "#14532d",
  padding: 18,
  borderRadius: 14,
  marginTop: 15,
  border: "1px solid #22c55e",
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

const quoteBox: React.CSSProperties = {
  background: "#334155",
  padding: 18,
  borderRadius: 14,
  marginTop: 15,
};

const whatsappButton: React.CSSProperties = {
  background: "#16a34a",
  color: "white",
  padding: "10px 14px",
  borderRadius: 8,
  border: "none",
  cursor: "pointer",
  marginTop: 10,
  marginRight: 8,
};

const blueButton: React.CSSProperties = {
  background: "#2563eb",
  color: "white",
  padding: "10px 14px",
  borderRadius: 8,
  border: "none",
  cursor: "pointer",
  marginTop: 10,
  marginRight: 8,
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