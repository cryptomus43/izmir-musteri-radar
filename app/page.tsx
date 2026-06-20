"use client";

import { useEffect, useMemo, useState } from "react";

const defaultDistricts = ["Aliağa","Balçova","Bayındır","Bayraklı","Bergama","Beydağ","Bornova","Buca","Çeşme","Çiğli","Dikili","Foça","Gaziemir","Güzelbahçe","Karabağlar","Karaburun","Karşıyaka","Kemalpaşa","Kınık","Kiraz","Konak","Menderes","Menemen","Narlıdere","Ödemiş","Seferihisar","Selçuk","Tire","Torbalı","Urla"];
const defaultServices = ["Halı Yıkama","Koltuk Yıkama","Yorgan Yıkama","Battaniye Yıkama","Stor Perde Yıkama","Yerinde Koltuk Temizleme","Araç Koltuğu Temizleme"];
const defaultCarpetTypes = ["Hereke Halı","İpek Halı","El Dokuma Halı","Bambu Halı","Yün Halı","Doğal İplik Halı","Makine Halısı","Shaggy Halı","Antika Halı","Kilim","Step Halı","Nepal Halısı"];
const defaultCompetitors = ["Siltem Halı Yıkama","Yasemin Halı Yıkama","Ege Halı Yıkama","Aktif Halı Yıkama","Temiz Eller Halı Yıkama"];

type Opportunity = {
  id: number;
  source: string;
  firm: string;
  district: string;
  text: string;
  type: string;
  score: number;
  status: string;
};

const defaultOpportunities: Opportunity[] = [
  { id: 1, source: "Instagram", firm: "Siltem Halı Yıkama", district: "Buca", text: "Buca’dan halı alıyor musunuz, fiyatınız nedir?", type: "Fiyat Sorusu", score: 96, status: "Çok Sıcak" },
  { id: 2, source: "Facebook", firm: "Ege Halı Yıkama", district: "Bornova", text: "Koltuk yıkama için uygun firma arıyorum.", type: "Hizmet Talebi", score: 91, status: "Sıcak" },
  { id: 3, source: "Google", firm: "Aktif Halı Yıkama", district: "Karabağlar", text: "Stor perde yıkıyor musunuz?", type: "Hizmet Sorusu", score: 87, status: "Takip Et" },
  { id: 4, source: "X", firm: "Temiz Eller Halı Yıkama", district: "Konak", text: "Halılar geç geldi, başka firma önerisi olan var mı?", type: "Şikayet / Fırsat", score: 93, status: "Sıcak" },
];

export default function Home() {
  const [districts, setDistricts] = useState(defaultDistricts);
  const [services, setServices] = useState(defaultServices);
  const [carpetTypes, setCarpetTypes] = useState(defaultCarpetTypes);
  const [competitors, setCompetitors] = useState(defaultCompetitors);
  const [opportunities, setOpportunities] = useState<Opportunity[]>(defaultOpportunities);

  const [selectedDistricts, setSelectedDistricts] = useState<string[]>([]);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedCarpets, setSelectedCarpets] = useState<string[]>([]);
  const [selectedCompetitors, setSelectedCompetitors] = useState<string[]>([]);

  const [districtSearch, setDistrictSearch] = useState("");
  const [serviceSearch, setServiceSearch] = useState("");
  const [carpetSearch, setCarpetSearch] = useState("");
  const [competitorSearch, setCompetitorSearch] = useState("");

  const [newDistrict, setNewDistrict] = useState("");
  const [newService, setNewService] = useState("");
  const [newCarpet, setNewCarpet] = useState("");
  const [newCompetitor, setNewCompetitor] = useState("");

  const [newOppSource, setNewOppSource] = useState("Instagram");
  const [newOppFirm, setNewOppFirm] = useState("");
  const [newOppDistrict, setNewOppDistrict] = useState("Buca");
  const [newOppText, setNewOppText] = useState("");
  const [newOppType, setNewOppType] = useState("Fiyat Sorusu");
  const [newOppScore, setNewOppScore] = useState(90);
  const [newOppStatus, setNewOppStatus] = useState("Sıcak");

  const [radarStarted, setRadarStarted] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const d = localStorage.getItem("districts");
    const s = localStorage.getItem("services");
    const c = localStorage.getItem("carpetTypes");
    const f = localStorage.getItem("competitors");
    const o = localStorage.getItem("opportunities");

    if (d) setDistricts(JSON.parse(d));
    if (s) setServices(JSON.parse(s));
    if (c) setCarpetTypes(JSON.parse(c));
    if (f) setCompetitors(JSON.parse(f));
    if (o) setOpportunities(JSON.parse(o));

    setLoaded(true);
  }, []);

  useEffect(() => { if (loaded) localStorage.setItem("districts", JSON.stringify(districts)); }, [districts, loaded]);
  useEffect(() => { if (loaded) localStorage.setItem("services", JSON.stringify(services)); }, [services, loaded]);
  useEffect(() => { if (loaded) localStorage.setItem("carpetTypes", JSON.stringify(carpetTypes)); }, [carpetTypes, loaded]);
  useEffect(() => { if (loaded) localStorage.setItem("competitors", JSON.stringify(competitors)); }, [competitors, loaded]);
  useEffect(() => { if (loaded) localStorage.setItem("opportunities", JSON.stringify(opportunities)); }, [opportunities, loaded]);

  function toggle(value: string, list: string[], setter: (v: string[]) => void) {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  }

  function addItem(value: string, list: string[], setList: (v: string[]) => void, clear: () => void) {
    const name = value.trim();
    if (!name) return alert("Lütfen isim yaz.");
    if (list.some((x) => x.toLowerCase() === name.toLowerCase())) return alert("Bu kayıt zaten var.");
    setList([...list, name]);
    clear();
  }

  function removeItem(name: string, list: string[], setList: (v: string[]) => void, selectedList: string[], setSelectedList: (v: string[]) => void) {
    setList(list.filter((x) => x !== name));
    setSelectedList(selectedList.filter((x) => x !== name));
  }

  function addOpportunity() {
    if (!newOppText.trim()) return alert("Fırsat mesajını yaz.");
    if (!newOppFirm.trim()) return alert("Firma adını yaz.");

    const item: Opportunity = {
      id: Date.now(),
      source: newOppSource,
      firm: newOppFirm.trim(),
      district: newOppDistrict,
      text: newOppText.trim(),
      type: newOppType,
      score: Number(newOppScore),
      status: newOppStatus,
    };

    setOpportunities([item, ...opportunities]);
    setNewOppText("");
    setNewOppFirm("");
  }

  function deleteOpportunity(id: number) {
    setOpportunities(opportunities.filter((x) => x.id !== id));
  }

  function makeMessage(item: Opportunity) {
    alert(
      `Hazır Mesaj:\n\nMerhaba, ${item.district} bölgesinde halı ve koltuk yıkama hizmetimiz vardır. ` +
      `Ücretsiz alım-servis imkânımız bulunur. Fiyat ve randevu için yardımcı olabiliriz.`
    );
  }

  function resetAll() {
    if (!confirm("Tüm listeyi ilk haline döndürmek istiyor musun?")) return;
    setDistricts(defaultDistricts);
    setServices(defaultServices);
    setCarpetTypes(defaultCarpetTypes);
    setCompetitors(defaultCompetitors);
    setOpportunities(defaultOpportunities);
    setSelectedDistricts([]);
    setSelectedServices([]);
    setSelectedCarpets([]);
    setSelectedCompetitors([]);
    setRadarStarted(false);
  }

  const filteredDistricts = useMemo(() => districts.filter((x) => x.toLowerCase().includes(districtSearch.toLowerCase())), [districts, districtSearch]);
  const filteredServices = useMemo(() => services.filter((x) => x.toLowerCase().includes(serviceSearch.toLowerCase())), [services, serviceSearch]);
  const filteredCarpets = useMemo(() => carpetTypes.filter((x) => x.toLowerCase().includes(carpetSearch.toLowerCase())), [carpetTypes, carpetSearch]);
  const filteredCompetitors = useMemo(() => competitors.filter((x) => x.toLowerCase().includes(competitorSearch.toLowerCase())), [competitors, competitorSearch]);

  const visibleOpportunities = opportunities.filter((item) => {
    const districtOk = selectedDistricts.length === 0 || selectedDistricts.includes(item.district);
    const firmOk = selectedCompetitors.length === 0 || selectedCompetitors.includes(item.firm);
    return districtOk && firmOk;
  });

  return (
    <main style={page}>
      <h1 style={{ fontSize: 42 }}>İzmir Müşteri Radar</h1>
      <p>İlçe, hizmet, halı türü, rakip firma ve müşteri fırsat takip paneli.</p>

      {radarStarted && (
        <div style={activeBox}>
          <h2>✅ Radar Başlatıldı</h2>
          <p><b>Durum:</b> Aktif</p>
          <p><b>İlçeler:</b> {selectedDistricts.join(", ") || "Tüm İzmir"}</p>
          <p><b>Hizmetler:</b> {selectedServices.join(", ") || "Tüm Hizmetler"}</p>
          <p><b>Halı Türleri:</b> {selectedCarpets.join(", ") || "Tüm Halı Türleri"}</p>
          <p><b>Rakipler:</b> {selectedCompetitors.join(", ") || "Tüm Rakipler"}</p>
        </div>
      )}

      <div style={cards}>
        <div style={card}><p>İlçe</p><h1>{districts.length}</h1></div>
        <div style={card}><p>Hizmet</p><h1>{services.length}</h1></div>
        <div style={card}><p>Halı Türü</p><h1>{carpetTypes.length}</h1></div>
        <div style={card}><p>Rakip Firma</p><h1>{competitors.length}</h1></div>
        <div style={card}><p>Fırsat</p><h1>{visibleOpportunities.length}</h1></div>
      </div>

      <Section title="1. İlçe Ara, Ekle ve Seç">
        <input style={input} placeholder="İlçe ara: Buca, Bornova..." value={districtSearch} onChange={(e) => setDistrictSearch(e.target.value)} />
        <AddRow value={newDistrict} setValue={setNewDistrict} placeholder="Yeni ilçe ekle" button="İlçe Ekle" onAdd={() => addItem(newDistrict, districts, setDistricts, () => setNewDistrict(""))} />
        <div style={grid}>{filteredDistricts.map((item) => (
          <ItemBox key={item} item={item} selected={selectedDistricts} setSelected={setSelectedDistricts} list={districts} setList={setDistricts} />
        ))}</div>
      </Section>

      <Section title="2. Hizmet Ara, Ekle ve Seç">
        <input style={input} placeholder="Hizmet ara: koltuk, stor..." value={serviceSearch} onChange={(e) => setServiceSearch(e.target.value)} />
        <AddRow value={newService} setValue={setNewService} placeholder="Yeni hizmet ekle" button="Hizmet Ekle" onAdd={() => addItem(newService, services, setServices, () => setNewService(""))} />
        <div style={grid}>{filteredServices.map((item) => (
          <ItemBox key={item} item={item} selected={selectedServices} setSelected={setSelectedServices} list={services} setList={setServices} />
        ))}</div>
      </Section>

      <Section title="3. Halı Türü Ara, Ekle ve Seç">
        <input style={input} placeholder="Halı türü ara: hereke, ipek..." value={carpetSearch} onChange={(e) => setCarpetSearch(e.target.value)} />
        <AddRow value={newCarpet} setValue={setNewCarpet} placeholder="Yeni halı türü ekle" button="Halı Türü Ekle" onAdd={() => addItem(newCarpet, carpetTypes, setCarpetTypes, () => setNewCarpet(""))} />
        <div style={grid}>{filteredCarpets.map((item) => (
          <ItemBox key={item} item={item} selected={selectedCarpets} setSelected={setSelectedCarpets} list={carpetTypes} setList={setCarpetTypes} />
        ))}</div>
      </Section>

      <Section title="4. Rakip Firma Ara, Ekle ve Seç">
        <input style={input} placeholder="Firma ara: Siltem, Ege..." value={competitorSearch} onChange={(e) => setCompetitorSearch(e.target.value)} />
        <AddRow value={newCompetitor} setValue={setNewCompetitor} placeholder="Yeni firma ekle" button="Firma Ekle" onAdd={() => addItem(newCompetitor, competitors, setCompetitors, () => setNewCompetitor(""))} />
        <div style={grid}>{filteredCompetitors.map((item) => (
          <ItemBox key={item} item={item} selected={selectedCompetitors} setSelected={setSelectedCompetitors} list={competitors} setList={setCompetitors} />
        ))}</div>
      </Section>

      <Section title="5. Yeni Fırsat Ekle">
        <div style={formGrid}>
          <select style={input} value={newOppSource} onChange={(e) => setNewOppSource(e.target.value)}>
            <option>Instagram</option><option>Facebook</option><option>Google</option><option>TikTok</option><option>X</option>
          </select>

          <select style={input} value={newOppDistrict} onChange={(e) => setNewOppDistrict(e.target.value)}>
            {districts.map((x) => <option key={x}>{x}</option>)}
          </select>

          <input style={input} placeholder="Firma adı" value={newOppFirm} onChange={(e) => setNewOppFirm(e.target.value)} />

          <select style={input} value={newOppType} onChange={(e) => setNewOppType(e.target.value)}>
            <option>Fiyat Sorusu</option><option>Hizmet Talebi</option><option>Hizmet Sorusu</option><option>Şikayet / Fırsat</option><option>Acil Talep</option>
          </select>

          <select style={input} value={newOppStatus} onChange={(e) => setNewOppStatus(e.target.value)}>
            <option>Çok Sıcak</option><option>Sıcak</option><option>Takip Et</option><option>Beklemede</option>
          </select>

          <input style={input} type="number" min={0} max={100} value={newOppScore} onChange={(e) => setNewOppScore(Number(e.target.value))} />
        </div>

        <textarea
          style={{ ...input, minHeight: 90 }}
          placeholder="Müşterinin yorumu / talebi"
          value={newOppText}
          onChange={(e) => setNewOppText(e.target.value)}
        />

        <button style={button} onClick={addOpportunity}>Fırsat Kaydet</button>
      </Section>

      <Section title="6. Fırsat Akışı">
        {visibleOpportunities.map((item) => (
          <div key={item.id} style={opportunityBox}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
              <b>{item.source} • {item.firm}</b>
              <span style={scoreBadge}>Skor: {item.score}</span>
            </div>
            <p style={{ color: "#cbd5e1" }}>{item.text}</p>
            <p><b>İlçe:</b> {item.district} | <b>Tür:</b> {item.type} | <b>Durum:</b> {item.status}</p>
            <button style={smallButton} onClick={() => makeMessage(item)}>Hazır Mesaj Oluştur</button>
            <button style={deleteButton} onClick={() => deleteOpportunity(item.id)}>Sil</button>
          </div>
        ))}
      </Section>

      <div style={section}>
        <h2>Seçim Özeti</h2>
        <p><b>İl:</b> İzmir</p>
        <p><b>İlçeler:</b> {selectedDistricts.join(", ") || "Seçilmedi"}</p>
        <p><b>Hizmetler:</b> {selectedServices.join(", ") || "Seçilmedi"}</p>
        <p><b>Halı Türleri:</b> {selectedCarpets.join(", ") || "Seçilmedi"}</p>
        <p><b>Rakipler:</b> {selectedCompetitors.join(", ") || "Seçilmedi"}</p>

        <button style={button} onClick={() => setRadarStarted(true)}>Radarı Başlat</button>
        <button style={resetButton} onClick={resetAll}>Tüm Listeleri Sıfırla</button>
      </div>
    </main>
  );

  function ItemBox(props: { item: string; selected: string[]; setSelected: (v: string[]) => void; list: string[]; setList: (v: string[]) => void }) {
    const { item, selected, setSelected, list, setList } = props;
    return (
      <div style={firmBox}>
        <label>
          <input type="checkbox" checked={selected.includes(item)} onChange={() => toggle(item, selected, setSelected)} />
          {item}
        </label>
        <button style={deleteButton} onClick={() => removeItem(item, list, setList, selected, setSelected)}>Sil</button>
      </div>
    );
  }
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <div style={section}><h2>{title}</h2>{children}</div>;
}

function AddRow({ value, setValue, placeholder, button, onAdd }: { value: string; setValue: (v: string) => void; placeholder: string; button: string; onAdd: () => void }) {
  return (
    <div style={row}>
      <input style={{ ...input, marginTop: 0 }} placeholder={placeholder} value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") onAdd(); }} />
      <button style={addButton} onClick={onAdd}>{button}</button>
    </div>
  );
}

const page: React.CSSProperties = { minHeight: "100vh", background: "#0f172a", color: "white", padding: 30, fontFamily: "Arial, sans-serif" };
const cards: React.CSSProperties = { display: "flex", gap: 20, marginTop: 30, flexWrap: "wrap" };
const card: React.CSSProperties = { background: "#1e293b", padding: 20, borderRadius: 16, width: 190 };
const section: React.CSSProperties = { background: "#1e293b", marginTop: 30, padding: 25, borderRadius: 16 };
const activeBox: React.CSSProperties = { background: "#14532d", marginTop: 25, padding: 25, borderRadius: 16, border: "1px solid #22c55e" };
const grid: React.CSSProperties = { display: "flex", flexWrap: "wrap", gap: 12, marginTop: 15 };
const row: React.CSSProperties = { display: "flex", gap: 10, marginTop: 15 };
const formGrid: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10 };
const firmBox: React.CSSProperties = { background: "#334155", padding: "12px 16px", borderRadius: 10, display: "flex", gap: 12, alignItems: "center" };
const input: React.CSSProperties = { width: "100%", padding: 14, borderRadius: 10, border: "1px solid #475569", background: "#0f172a", color: "white", marginTop: 10 };
const button: React.CSSProperties = { marginTop: 20, background: "#16a34a", color: "white", padding: "14px 22px", borderRadius: 10, border: "none", fontSize: 16, cursor: "pointer" };
const resetButton: React.CSSProperties = { marginTop: 20, marginLeft: 12, background: "#7f1d1d", color: "white", padding: "14px 22px", borderRadius: 10, border: "none", fontSize: 16, cursor: "pointer" };
const addButton: React.CSSProperties = { background: "#2563eb", color: "white", padding: "0 20px", borderRadius: 10, border: "none", cursor: "pointer", whiteSpace: "nowrap" };
const deleteButton: React.CSSProperties = { background: "#dc2626", color: "white", padding: "8px 12px", borderRadius: 8, border: "none", cursor: "pointer", colorScheme: "dark", marginLeft: 8 };
const opportunityBox: React.CSSProperties = { background: "#334155", padding: 18, borderRadius: 14, marginTop: 14 };
const scoreBadge: React.CSSProperties = { background: "#16a34a", padding: "6px 10px", borderRadius: 10 };
const smallButton: React.CSSProperties = { background: "#2563eb", color: "white", padding: "10px 14px", borderRadius: 8, border: "none", cursor: "pointer", marginRight: 8 };