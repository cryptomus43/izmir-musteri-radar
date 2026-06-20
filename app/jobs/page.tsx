"use client";

import { useEffect, useMemo, useState } from "react";

type Job = {
  id: number;
  customerName: string;
  phone: string;
  district: string;
  service: string;
  status: string;
  price: number;
  payment: string;
  pickupDate: string;
  deliveryDate: string;
  note: string;
};

const defaultJobs: Job[] = [];

const districts = ["Buca","Bornova","Karabağlar","Konak","Bayraklı","Karşıyaka","Gaziemir","Menderes","Balçova"];
const services = ["Halı Yıkama","Koltuk Yıkama","Yorgan Yıkama","Battaniye Yıkama","Stor Perde Yıkama"];
const statuses = ["Alınacak","Alındı","Yıkanıyor","Kuruyor","Teslim Edilecek","Teslim Edildi","İptal"];
const payments = ["Ödenmedi","Kapora Alındı","Ödendi"];

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>(defaultJobs);
  const [search, setSearch] = useState("");

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("Buca");
  const [service, setService] = useState("Halı Yıkama");
  const [status, setStatus] = useState("Alınacak");
  const [price, setPrice] = useState(0);
  const [payment, setPayment] = useState("Ödenmedi");
  const [pickupDate, setPickupDate] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("jobsPage");
    if (saved) setJobs(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("jobsPage", JSON.stringify(jobs));
  }, [jobs]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return jobs.filter((x) =>
      `${x.customerName} ${x.phone} ${x.district} ${x.service} ${x.status} ${x.payment} ${x.note}`
        .toLowerCase()
        .includes(q)
    );
  }, [jobs, search]);

  function addJob() {
    if (!customerName.trim()) return alert("Müşteri adı yaz.");
    if (!phone.trim()) return alert("Telefon yaz.");

    const item: Job = {
      id: Date.now(),
      customerName: customerName.trim(),
      phone: phone.trim(),
      district,
      service,
      status,
      price: Number(price),
      payment,
      pickupDate,
      deliveryDate,
      note: note.trim(),
    };

    setJobs([item, ...jobs]);

    setCustomerName("");
    setPhone("");
    setPrice(0);
    setPickupDate("");
    setDeliveryDate("");
    setNote("");
    setStatus("Alınacak");
    setPayment("Ödenmedi");
  }

  function deleteJob(id: number) {
    if (!confirm("Bu işi silmek istiyor musun?")) return;
    setJobs(jobs.filter((x) => x.id !== id));
  }

  function updateJob(id: number, key: keyof Job, value: string | number) {
    setJobs(jobs.map((x) => x.id === id ? { ...x, [key]: value } : x));
  }

  function sendWhatsapp(job: Job) {
    const cleanPhone = job.phone.replace(/\D/g, "");
    const message =
      `Merhaba ${job.customerName},\n\n` +
      `${job.service} işleminizin durumu: ${job.status}\n` +
      `Teslim tarihi: ${job.deliveryDate || "Belirlenmedi"}\n` +
      `Tutar: ${job.price} TL\n` +
      `Ödeme durumu: ${job.payment}`;

    const url = `https://wa.me/90${cleanPhone.replace(/^0/, "")}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  }

  function resetAll() {
    if (!confirm("İş takip listesini sıfırlamak istiyor musun?")) return;
    setJobs(defaultJobs);
  }

  const totalPrice = filtered.reduce((sum, x) => sum + Number(x.price || 0), 0);
  const completed = filtered.filter((x) => x.status === "Teslim Edildi").length;
  const pending = filtered.filter((x) => x.status !== "Teslim Edildi" && x.status !== "İptal").length;
  const unpaid = filtered.filter((x) => x.payment === "Ödenmedi").length;

  return (
    <main style={page}>
      <h1 style={{ fontSize: 42 }}>İş Takip Merkezi</h1>
      <p style={{ color: "#cbd5e1" }}>
        Alım, yıkama, teslimat ve ödeme takibi.
      </p>

      <nav style={menu}>
        <a style={link} href="/">Ana Panel</a>
        <a style={link} href="/dashboard">Dashboard</a>
        <a style={link} href="/competitors">Rakip Firmalar</a>
        <a style={link} href="/opportunities">Fırsatlar</a>
        <a style={link} href="/customers">Müşteriler</a>
        <a style={link} href="/quote">Teklif</a>
        <a style={link} href="/jobs">İş Takip</a>
        <a style={link} href="/reports">Raporlar</a>
        <a style={link} href="/social-radar">Sosyal Radar</a>
      </nav>

      <div style={cards}>
        <div style={card}><p>Toplam İş</p><h1>{filtered.length}</h1></div>
        <div style={card}><p>Devam Eden</p><h1>{pending}</h1></div>
        <div style={card}><p>Tamamlanan</p><h1>{completed}</h1></div>
        <div style={card}><p>Ödenmedi</p><h1>{unpaid}</h1></div>
        <div style={card}><p>Toplam Tutar</p><h1>{totalPrice} ₺</h1></div>
      </div>

      <div style={section}>
        <h2>Yeni İş Ekle</h2>

        <div style={formGrid}>
          <input style={input} placeholder="Müşteri adı" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
          <input style={input} placeholder="Telefon" value={phone} onChange={(e) => setPhone(e.target.value)} />

          <select style={input} value={district} onChange={(e) => setDistrict(e.target.value)}>
            {districts.map((x) => <option key={x}>{x}</option>)}
          </select>

          <select style={input} value={service} onChange={(e) => setService(e.target.value)}>
            {services.map((x) => <option key={x}>{x}</option>)}
          </select>

          <select style={input} value={status} onChange={(e) => setStatus(e.target.value)}>
            {statuses.map((x) => <option key={x}>{x}</option>)}
          </select>

          <select style={input} value={payment} onChange={(e) => setPayment(e.target.value)}>
            {payments.map((x) => <option key={x}>{x}</option>)}
          </select>

          <input style={input} type="number" placeholder="Tutar" value={price} onChange={(e) => setPrice(Number(e.target.value))} />
          <input style={input} type="date" value={pickupDate} onChange={(e) => setPickupDate(e.target.value)} />
          <input style={input} type="date" value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} />
        </div>

        <textarea
          style={{ ...input, minHeight: 90 }}
          placeholder="İş notu"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        <button style={button} onClick={addJob}>İşi Kaydet</button>
        <button style={resetButton} onClick={resetAll}>Listeyi Sıfırla</button>
      </div>

      <div style={section}>
        <h2>İş Ara</h2>
        <input
          style={input}
          placeholder="Müşteri, telefon, ilçe, hizmet, durum ara..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div style={section}>
        <h2>İş Listesi</h2>

        {filtered.map((item) => (
          <div key={item.id} style={jobBox}>
            <h3>{item.customerName}</h3>
            <p><b>Telefon:</b> {item.phone}</p>
            <p><b>İlçe:</b> {item.district}</p>
            <p><b>Hizmet:</b> {item.service}</p>
            <p><b>Alım Tarihi:</b> {item.pickupDate || "Yok"}</p>
            <p><b>Teslim Tarihi:</b> {item.deliveryDate || "Yok"}</p>
            <p><b>Tutar:</b> {item.price} ₺</p>
            <p><b>Not:</b> {item.note || "Yok"}</p>

            <div style={formGrid}>
              <select style={input} value={item.status} onChange={(e) => updateJob(item.id, "status", e.target.value)}>
                {statuses.map((x) => <option key={x}>{x}</option>)}
              </select>

              <select style={input} value={item.payment} onChange={(e) => updateJob(item.id, "payment", e.target.value)}>
                {payments.map((x) => <option key={x}>{x}</option>)}
              </select>

              <input style={input} type="number" value={item.price} onChange={(e) => updateJob(item.id, "price", Number(e.target.value))} />
            </div>

            <button style={whatsappButton} onClick={() => sendWhatsapp(item)}>WhatsApp Bilgi Gönder</button>
            <button style={deleteButton} onClick={() => deleteJob(item.id)}>Sil</button>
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

const jobBox: React.CSSProperties = {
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

const deleteButton: React.CSSProperties = {
  background: "#dc2626",
  color: "white",
  padding: "10px 14px",
  borderRadius: 8,
  border: "none",
  cursor: "pointer",
  marginTop: 10,
};