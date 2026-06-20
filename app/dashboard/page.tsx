"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

export default function DashboardPage() {
  const [competitors, setCompetitors] = useState(0);
  const [socialRadar, setSocialRadar] = useState(0);
  const [opportunities, setOpportunities] = useState(0);
  const [customers, setCustomers] = useState(0);

  const [hotOpportunities, setHotOpportunities] = useState(0);
  const [convertedOpportunities, setConvertedOpportunities] = useState(0);
  const [waitingCustomers, setWaitingCustomers] = useState(0);
  const [completedCustomers, setCompletedCustomers] = useState(0);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    setLoading(true);

    const { count: competitorCount } = await supabase
      .from("competitors_crm")
      .select("*", { count: "exact", head: true });

    const { count: socialCount } = await supabase
      .from("social_radar")
      .select("*", { count: "exact", head: true });

    const { count: opportunityCount } = await supabase
      .from("opportunities_crm")
      .select("*", { count: "exact", head: true });

    const { count: customerCount } = await supabase
      .from("customers_crm")
      .select("*", { count: "exact", head: true });

    const { count: hotCount } = await supabase
      .from("opportunities_crm")
      .select("*", { count: "exact", head: true })
      .eq("status", "Çok Sıcak");

    const { count: convertedCount } = await supabase
      .from("opportunities_crm")
      .select("*", { count: "exact", head: true })
      .eq("converted", true);

    const { count: waitingCount } = await supabase
      .from("customers_crm")
      .select("*", { count: "exact", head: true })
      .eq("status", "Bekliyor");

    const { count: completedCount } = await supabase
      .from("customers_crm")
      .select("*", { count: "exact", head: true })
      .eq("status", "İş Tamamlandı");

    setCompetitors(competitorCount || 0);
    setSocialRadar(socialCount || 0);
    setOpportunities(opportunityCount || 0);
    setCustomers(customerCount || 0);
    setHotOpportunities(hotCount || 0);
    setConvertedOpportunities(convertedCount || 0);
    setWaitingCustomers(waitingCount || 0);
    setCompletedCustomers(completedCount || 0);

    setLoading(false);
  }

  return (
    <main style={page}>
      <h1 style={{ fontSize: 42 }}>Yönetim Paneli</h1>
      <p style={{ color: "#cbd5e1" }}>
        Supabase bağlantılı genel sistem özeti.
      </p>

      <nav style={menu}>
        <a style={link} href="/">Ana Panel</a>
        <a style={link} href="/dashboard">Dashboard</a>
        <a style={link} href="/competitors">Rakip Firmalar</a>
        <a style={link} href="/social-radar">Sosyal Radar</a>
        <a style={link} href="/opportunities">Fırsatlar</a>
        <a style={link} href="/customers">Müşteriler</a>
      </nav>

      <button style={button} onClick={loadDashboard}>
        Verileri Yenile
      </button>

      {loading && <p>Yükleniyor...</p>}

      {!loading && (
        <div style={cards}>
          <Card title="Rakip Firma" value={competitors} />
          <Card title="Sosyal Radar" value={socialRadar} />
          <Card title="Fırsat" value={opportunities} />
          <Card title="Müşteri" value={customers} />
          <Card title="Çok Sıcak Fırsat" value={hotOpportunities} />
          <Card title="Müşteriye Çevrilen" value={convertedOpportunities} />
          <Card title="Bekleyen Müşteri" value={waitingCustomers} />
          <Card title="Tamamlanan İş" value={completedCustomers} />
        </div>
      )}

      <div style={section}>
        <h2>Sistem Durumu</h2>
        <p>✅ Rakip Firmalar Supabase bağlı</p>
        <p>✅ Sosyal Radar Supabase bağlı</p>
        <p>✅ Fırsatlar Supabase bağlı</p>
        <p>✅ Müşteriler Supabase bağlı</p>
        <p>✅ Dashboard Supabase verilerini okuyor</p>
      </div>
    </main>
  );
}

function Card({ title, value }: { title: string; value: string | number }) {
  return (
    <div style={card}>
      <p>{title}</p>
      <h1>{value}</h1>
    </div>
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
  width: 210,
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
};