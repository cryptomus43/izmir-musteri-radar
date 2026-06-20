"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabaseClient";

type Competitor = {
  id: number;
  name: string;
  district: string;
  phone: string;
  website: string;
  instagram: string;
  facebook: string;
  google_link: string;
  notes: string;
};

export default function CompetitorsPage() {
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [name, setName] = useState("");
  const [district, setDistrict] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [instagram, setInstagram] = useState("");
  const [facebook, setFacebook] = useState("");
  const [googleLink, setGoogleLink] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    loadCompetitors();
  }, []);

  async function loadCompetitors() {
    setLoading(true);

    const { data, error } = await supabase
      .from("competitors_crm")
      .select("*")
      .order("id", { ascending: false });

    if (!error && data) {
      setCompetitors(data);
    }

    setLoading(false);
  }

  async function addCompetitor() {
    if (!name.trim()) {
      alert("Firma adı gerekli");
      return;
    }

    const { error } = await supabase.from("competitors_crm").insert([
      {
        name,
        district,
        phone,
        website,
        instagram,
        facebook,
        google_link: googleLink,
        notes,
      },
    ]);

    if (error) {
      alert(error.message);
      return;
    }

    setName("");
    setDistrict("");
    setPhone("");
    setWebsite("");
    setInstagram("");
    setFacebook("");
    setGoogleLink("");
    setNotes("");

    loadCompetitors();
  }

  async function deleteCompetitor(id: number) {
    if (!confirm("Firma silinsin mi?")) return;

    const { error } = await supabase
      .from("competitors_crm")
      .delete()
      .eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    loadCompetitors();
  }

  const filteredCompetitors = useMemo(() => {
    const q = search.toLowerCase();

    return competitors.filter((item) =>
      `${item.name} ${item.district} ${item.phone} ${item.website} ${item.instagram} ${item.facebook} ${item.google_link} ${item.notes}`
        .toLowerCase()
        .includes(q)
    );
  }, [competitors, search]);

  return (
    <main style={page}>
      <h1 style={{ fontSize: 42 }}>Rakip Firma Merkezi</h1>

      <p style={{ color: "#cbd5e1" }}>
        Supabase bağlantılı rakip firma sistemi
      </p>

      <div style={section}>
        <h2>Yeni Firma</h2>

        <input
          style={input}
          placeholder="Firma Adı"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          style={input}
          placeholder="İlçe"
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
        />

        <input
          style={input}
          placeholder="Telefon"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        <input
          style={input}
          placeholder="Website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />

        <input
          style={input}
          placeholder="Instagram"
          value={instagram}
          onChange={(e) => setInstagram(e.target.value)}
        />

        <input
          style={input}
          placeholder="Facebook"
          value={facebook}
          onChange={(e) => setFacebook(e.target.value)}
        />

        <input
          style={input}
          placeholder="Google Maps"
          value={googleLink}
          onChange={(e) => setGoogleLink(e.target.value)}
        />

        <textarea
          style={{
            ...input,
            minHeight: 100,
          }}
          placeholder="Notlar"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <button style={greenButton} onClick={addCompetitor}>
          Kaydet
        </button>
      </div>

      <div style={section}>
        <h2>Firma Ara</h2>

        <input
          style={input}
          placeholder="Firma, ilçe, telefon, Instagram, not ara..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <p style={{ color: "#cbd5e1" }}>
          Gösterilen: {filteredCompetitors.length} / Toplam: {competitors.length}
        </p>
      </div>

      <div style={section}>
        <h2>Firma Listesi</h2>

        {loading && <p>Yükleniyor...</p>}

        {!loading &&
          filteredCompetitors.map((item) => (
            <div key={item.id} style={firmCard}>
              <div>
                <h3>{item.name}</h3>

                <p>
                  <b>İlçe:</b> {item.district}
                </p>

                <p>
                  <b>Telefon:</b> {item.phone}
                </p>

                <p>
                  <b>Website:</b> {item.website}
                </p>

                <p>
                  <b>Instagram:</b> {item.instagram}
                </p>

                <p>
                  <b>Facebook:</b> {item.facebook}
                </p>

                <p>
                  <b>Google:</b> {item.google_link}
                </p>

                <p>
                  <b>Not:</b> {item.notes}
                </p>
              </div>

              <button
                style={deleteButton}
                onClick={() => deleteCompetitor(item.id)}
              >
                Sil
              </button>
            </div>
          ))}
      </div>
    </main>
  );
}

const page = {
  minHeight: "100vh",
  background: "#0f172a",
  color: "white",
  padding: 30,
};

const section = {
  background: "#1e293b",
  padding: 20,
  borderRadius: 12,
  marginTop: 25,
};

const input = {
  width: "100%",
  padding: 12,
  borderRadius: 10,
  border: "1px solid #334155",
  background: "#020617",
  color: "white",
  marginTop: 10,
};

const greenButton = {
  marginTop: 15,
  background: "#16a34a",
  color: "white",
  border: "none",
  padding: "12px 20px",
  borderRadius: 10,
  cursor: "pointer",
};

const deleteButton = {
  background: "#dc2626",
  color: "white",
  border: "none",
  padding: "10px 14px",
  borderRadius: 8,
  cursor: "pointer",
  height: 40,
};

const firmCard = {
  background: "#334155",
  borderRadius: 12,
  padding: 20,
  marginTop: 15,
  display: "flex",
  justifyContent: "space-between",
};