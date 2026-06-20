"use client";

import { useEffect, useMemo, useState } from "react";

type ReportItem = {
  id: number;
  date: string;
  source: string;
  district: string;
  service: string;
  status: string;
  amount: number;
};

const defaultReports: ReportItem[] = [
  { id: 1, date: "20.06.2026", source: "Instagram", district: "Buca", service: "Halı Yıkama", status: "Teklif Verildi", amount: 850 },
  { id: 2, date: "20.06.2026", source: "Facebook", district: "Bornova", service: "Koltuk Yıkama", status: "Randevu Alındı", amount: 1200 },
  { id: 3, date: "19.06.2026", source: "Google", district: "Karabağlar", service: "Stor Perde Yıkama", status: "İş Tamamlandı", amount: 650 },
];

export default function ReportsPage() {
  const [reports, setReports] = useState<ReportItem[]>(defaultReports);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("reportsPage");
    if (saved) setReports(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("reportsPage", JSON.stringify(reports));
  }, [reports]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return reports.filter((x) =>
      `${x.date} ${x.source} ${x.district} ${x.service} ${x.status}`
        .toLowerCase()
        .includes(q)
    );
  }, [reports, search]);

  const totalAmount = filtered.reduce((sum, x) => sum + x.amount, 0);
  const completed = filtered.filter((x) => x.status === "İş Tamamlandı").length;
  const appointments = filtered.filter((x) => x.status === "Randevu Alındı").length;
  const offers = filtered.filter((x) => x.status === "Teklif Verildi").length;

  function deleteReport(id: number) {
    if (!confirm("Bu rapor kaydını silmek istiyor musun?")) return;
    setReports(reports.filter((x) => x.id !== id));
  }

  function resetReports() {
    if (!confirm("Raporları sıfırlamak istiyor musun?")) return;
    setReports(defaultReports);
  }

  return (
    <main style={page}>
      <h1 style={{ fontSize: 42 }}>Raporlar</h1>
      <p style={{ color: "#cbd5e1" }}>
        Fırsat, müşteri, randevu ve tahmini ciro rapor ekranı.
      </p>

      <nav style={menu}>
        <a style={link} href="/">Ana Panel</a>
        <a style={link} href="/competitors">Rakip Firmalar</a>
        <a style={link} href="/opportunities">Fırsatlar</a>
        <a style={link} href="/customers">Müşteriler</a>
        <a style={link} href="/reports">Raporlar</a>
      </nav>

      <div style={cards}>
        <div style={card}><p>Toplam Kayıt</p><h1>{filtered.length}</h1></div>
        <div style={card}><p>Teklif Verildi</p><h1>{offers}</h1></div>
        <div style={card}><p>Randevu</p><h1>{appointments}</h1></div>
        <div style={card}><p>Tamamlanan</p><h1>{completed}</h1></div>
        <div style={card}><p>Tahmini Ciro</p><h1>{totalAmount} ₺</h1></div>
      </div>

      <div style={section}>
        <h2>Rapor Ara</h2>
        <input
          style={input}
          placeholder="Tarih, kaynak, ilçe, hizmet, durum ara..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button style={resetButton} onClick={resetReports}>Raporları Sıfırla</button>
      </div>

      <div style={section}>
        <h2>Rapor Listesi</h2>

        {filtered.map((item) => (
          <div key={item.id} style={row}>
            <div>
              <h3>{item.service}</h3>
              <p><b>Tarih:</b> {item.date}</p>
              <p><b>Kaynak:</b> {item.source}</p>
              <p><b>İlçe:</b> {item.district}</p>
              <p><b>Durum:</b> {item.status}</p>
              <p><b>Tutar:</b> {item.amount} ₺</p>
            </div>

            <button style={deleteButton} onClick={() => deleteReport(item.id)}>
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

const row: React.CSSProperties = {
  background: "#334155",
  padding: 18,
  borderRadius: 14,
  marginTop: 15,
  display: "flex",
  justifyContent: "space-between",
  gap: 20,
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

const deleteButton: React.CSSProperties = {
  background: "#dc2626",
  color: "white",
  padding: "10px 14px",
  borderRadius: 8,
  border: "none",
  cursor: "pointer",
  height: 40,
};