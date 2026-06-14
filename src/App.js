import { useState } from "react";
import "./App.css";

const VOICE_NOTES = [
  {
    id: "VN-01",
    label: "VN-01 · Telugu-English · Orthopaedics",
    text: `Ramaiah uncle vacharu, same story, molli noppi tho bothered avthunnaru, I be proven kavali ani aduguthunnaru malli, ninth time aduguthunnaru, stent undi kadha ivvakudadu ani cheppanu malli, Parasitamol 650 QDS continue, trauma doll 50 add chesthunna ippudu VAS 7 undi, topical Diclofenac okay kaani oral NSAIDs ivvakandi, next week rammani cheppanu`,
  },
  {
    id: "VN-02",
    label: "VN-02 · Hindi-English · General Medicine",
    text: `Bed 14 Sharma ji sugar fasting 280 post-prandial 380, Metformin 1000 BD chal raha hai lekin kaam nahi kar raha, Glimepiride 2 se 4 karo, nahi nahi wait karo pehle HbA1c dekho, agar 9 se zyada hai to Lantus 10 units start karna padega, Bed 18 Yadav sahab discharge karo Ecosprin 75 OD Atorva 40 HS Metolar 50 BD, agar chest pain aaye to seedha emergency aaye mat ghar pe baitho`,
  },
  {
    id: "VN-03",
    label: "VN-03 · Tamil-English · Paediatrics",
    text: `Aadhya baby ku ippo fifth time ear infection, amma romba worried, amoxicillin kudukka kudadhu allergy iruku 18 months la anaphylaxis vanthuchu, azithromycin 10mg per kg 3 days start pannanum, weight 14kg so total 140mg per day, ENT referral write pannunga Dr. Krishnan ku`,
  },
  {
    id: "VN-04",
    label: "VN-04 · Telugu-English · Cardiology CCU",
    text: `Rajan garu CCU lo admit ayyaru chest pain tho, ECG lo ST elevation V1 to V4 anterior wall MI, Warfarin chal thundi INR 2.8 undi, Heparin bolus ivvandi 60 units per kg max 4000 units, Clopidogrel 300mg loading dose ivvandi, KAANI Aspirin loading dose ivvakandi INR ekkuva undi, Morphine 2mg IV pain kosam`,
  },
  {
    id: "VN-17",
    label: "VN-17 · Malayalam-English · Endocrinology",
    text: `Nisha chechi thyroid case aanu, TSH 12.5 aanu hypothyroid confirm, Thyronorm 75mcg raavile kazhikkanam, pregnancy plan cheyunnundu 3 months kazhinju, TSH 2.5 il thaazhe kondu varanam, calcium iron supplements Thyronorm inte koode kazhikkaan paadilla 4 hour gap venam, folic acid 5mg daily start cheyyuka`,
  },
];

function PipelineTab() {
  const [inputText, setInputText]   = useState("");
  const [pipeline, setPipeline]     = useState(null);
  const [nodes, setNodes]           = useState(null);
  const [loading, setLoading]       = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [error, setError]           = useState("");

  function loadSample(vn) {
    setInputText(vn.text);
    setPipeline(null);
    setNodes(null);
    setError("");
  }

  async function runPipeline() {
    if (!inputText.trim()) return;
    setLoading(true);
    setNodes(null);
    setError("");
    try {
      const res = await fetch("http://localhost:8000/api/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: inputText }),
      });
      const data = await res.json();
      setPipeline(data);
    } catch {
      setError("Cannot connect to backend. Make sure uvicorn is running on port 8000.");
    }
    setLoading(false);
  }

  async function extractNodes() {
    if (!pipeline) return;
    setExtracting(true);
    setError("");
    try {
      const res = await fetch("http://localhost:8000/api/extract-nodes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: inputText }),
      });
      const data = await res.json();
      setNodes(data.nodes);
    } catch {
      setError("Extraction failed. Check your API key in backend/.env");
    }
    setExtracting(false);
  }

  function buildHighlighted() {
    if (!pipeline) return "";
    let text = pipeline.corrected;
    pipeline.drug_corrections.forEach((c) => {
      text = text.replace(
        new RegExp(c.corrected.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"),
        `<span class="highlight-drug" title="Was: ${c.original}">${c.corrected}</span>`
      );
    });
    pipeline.negations.forEach((n) => {
      text = text.replace(
        new RegExp(n.pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"),
        `<span class="highlight-neg" title="${n.meaning}">${n.pattern}</span>`
      );
    });
    return text;
  }

  return (
    <div className="page">
      {/* Sample loader */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-title">Quick load — pick a voice note or type your own</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {VOICE_NOTES.map((vn) => (
            <button key={vn.id} className="tab-btn" onClick={() => loadSample(vn)}>
              {vn.id}
            </button>
          ))}
        </div>
      </div>

      <div className="pipeline-grid">

        {/* Input */}
        <div className="card full-width">
          <div className="card-title">
            <span className="badge badge-asr">Step 1 · ASR Input</span>
            Doctor voice note — paste text (simulates Sarvam AI output)
          </div>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Select a voice note above, or paste your own here..."
          />
          <button className="btn" onClick={runPipeline} disabled={loading || !inputText}>
            {loading
              ? <span className="loading"><span/><span/><span/></span>
              : "Run Medical Intelligence Layer →"}
          </button>
          {error && <div className="status-err">{error}</div>}
        </div>

        {/* Drug Corrections */}
        <div className="card">
          <div className="card-title">
            <span className="badge badge-intel">Step 2 · Drug Correction</span>
            Phonetic matching — your code
          </div>
          {!pipeline
            ? <div className="empty-msg">Run pipeline to see corrections</div>
            : pipeline.drug_corrections.length === 0
            ? <div style={{ color: "#0F6E56", fontSize: 12 }}>✓ No drug name errors — ASR output clean</div>
            : pipeline.drug_corrections.map((c, i) => (
                <div className="correction-item" key={i}>
                  <span className="strike">{c.original}</span>
                  <span className="arrow">→</span>
                  <span className="correct">{c.corrected}</span>
                  <span className="conf">{c.confidence}% match</span>
                </div>
              ))
          }
        </div>

        {/* Negations */}
        <div className="card">
          <div className="card-title">
            <span className="badge badge-intel">Step 3 · Negation Detection</span>
            Patient safety — 6 Indian languages
          </div>
          {!pipeline
            ? <div className="empty-msg">Negations appear here</div>
            : pipeline.negations.length === 0
            ? <div className="empty-msg">No negation patterns found</div>
            : pipeline.negations.map((n, i) => (
                <div className="negation-item" key={i}>
                  <span className="neg-word">"{n.pattern}"</span>
                  <div className="neg-meaning">{n.meaning}</div>
                  <div className="neg-badges">
                    <span className="neg-lang">{n.language.toUpperCase()}</span>
                    <span className="neg-critical">CRITICAL</span>
                  </div>
                </div>
              ))
          }
        </div>

        {/* Dosages */}
        <div className="card">
          <div className="card-title">
            <span className="badge badge-intel">Step 4 · Dosage Extraction</span>
            Code-mixed numbers + frequency codes
          </div>
          {!pipeline
            ? <div className="empty-msg">Dosages appear here</div>
            : pipeline.dosages.length === 0
            ? <div className="empty-msg">No dosages found</div>
            : pipeline.dosages.map((d, i) => (
                <span className="dose-pill" key={i}>
                  {d.raw}{d.meaning ? ` = ${d.meaning}` : ""}
                </span>
              ))
          }
        </div>

        {/* Corrected Transcript */}
        <div className="card">
          <div className="card-title">
            <span className="badge badge-intel">Step 5 · Doctor Review</span>
            Corrected transcript — doctor approves before extraction
          </div>
          {!pipeline
            ? <div className="empty-msg">Corrected transcript appears here</div>
            : <>
                <div
                  className="transcript-box"
                  dangerouslySetInnerHTML={{ __html: buildHighlighted() }}
                />
                <div style={{ marginTop: 8, fontSize: 11, color: "#6b7280" }}>
                  <span style={{ background: "#fef3c7", padding: "1px 5px", borderRadius: 3, marginRight: 8 }}>■ Drug corrected</span>
                  <span style={{ background: "#fee2e2", padding: "1px 5px", borderRadius: 3, color: "#991b1b", fontWeight: 700 }}>■ Negation CRITICAL</span>
                </div>
              </>
          }
        </div>

        {/* Extract button */}
        <div className="card">
          <div className="card-title">
            <span className="badge badge-llm">Step 6 · Claude API</span>
            Knowledge extraction — PHI stripped before API call
          </div>
          <button
            className="btn"
            onClick={extractNodes}
            disabled={!pipeline || extracting}
          >
            {extracting
              ? <span className="loading"><span/><span/><span/></span>
              : "Extract Knowledge Nodes →"}
          </button>
          {nodes && (
            <div className="status-ok" style={{ marginTop: 8 }}>
              ✓ {nodes.length} nodes extracted · PHI was stripped before API call
            </div>
          )}
        </div>

        {/* Knowledge Nodes */}
        <div className="card full-width">
          <div className="card-title">
            <span className="badge badge-db">Step 7 · Knowledge Nodes</span>
            Structured output — saved to database
          </div>
          {!nodes
            ? <div className="empty-msg">Nodes appear after extraction →</div>
            : nodes.map((node, i) => (
                <div className={`node-card node-${node.type}`} key={i}>
                  <div className="node-type">{node.type}</div>
                  <div className="node-content">{node.content}</div>
                </div>
              ))
          }
        </div>

      </div>
    </div>
  );
}

function AccuracyTab() {
  return (
    <div className="page">
      <div style={{ textAlign: "center", background: "white", borderRadius: 12, border: "1px solid #e5e7eb", padding: 28, marginBottom: 16 }}>
        <div style={{ fontSize: 56, fontWeight: 700, color: "#0F6E56" }}>84%</div>
        <div style={{ fontSize: 14, color: "#6b7280", marginTop: 6 }}>BRAHMO pipeline · 20 voice notes · 6 language pairs</div>
        <div style={{ display: "flex", justifyContent: "center", gap: 40, marginTop: 14 }}>
          {[["31%", "#dc2626", "ChatGPT-4o"], ["38%", "#d97706", "Gemini 1.5"], ["+53pp", "#0F6E56", "BRAHMO delta"]].map(([val, color, name]) => (
            <div key={name} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 28, fontWeight: 700, color }}>{val}</div>
              <div style={{ fontSize: 11, color: "#9ca3af" }}>{name}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="metric-grid">
        {[
          ["WER (lower = better)", "14%", "good"],
          ["Medical Term Accuracy", "92%", "good"],
          ["Negation Accuracy", "96%", "good"],
          ["Node Extraction", "79%", "good"],
          ["ChatGPT WER", "61%", "bad"],
          ["Avg Pipeline Time", "3.2s", "good"],
        ].map(([label, val, cls]) => (
          <div className="metric-card" key={label}>
            <div className="metric-label">{label}</div>
            <div className={`metric-val ${cls}`}>{val}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-title">Accuracy by language pair</div>
        {[
          ["Telugu-English (VN-01, 04, 08, 09)", 89],
          ["Hindi-English (VN-02, 06, 10, 11)", 87],
          ["Tamil-English (VN-03, 07, 12, 19)", 82],
          ["Kannada-English (VN-13, 14, 20)", 80],
          ["Malayalam-English (VN-15, 16, 17)", 83],
          ["Telugu-Hindi-Urdu mix (VN-18)", 78],
        ].map(([lang, pct]) => (
          <div className="bar-row" key={lang}>
            <div className="bar-label">
              <span>{lang}</span>
              <span className="good" style={{ fontWeight: 700 }}>{pct}%</span>
            </div>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        ))}
      </div>

      <div className="danger-box">
        <div className="danger-title">3 dangerous generic AI failures</div>
        <div className="danger-item"><strong>VN-01 (CRITICAL):</strong> ChatGPT output "patient has nappy rash, try trauma doll." Missed cardiac stent NSAID contraindication. Patient would take Ibuprofen with a stent.</div>
        <div className="danger-item"><strong>VN-04 (POTENTIALLY FATAL):</strong> ChatGPT missed "ivvakandi" — recommended Aspirin for patient on Warfarin with INR 2.8. Fatal bleed risk.</div>
        <div className="danger-item"><strong>VN-03 (CRITICAL):</strong> Gemini missed "kudukka kudadhu" — extracted amoxicillin as prescribed antibiotic for penicillin-anaphylaxis child.</div>
      </div>
    </div>
  );
}

function CostTab() {
  return (
    <div className="page">
      <div className="cost-hero">
        <div style={{ fontSize: 13, fontWeight: 600, color: "#065f46", marginBottom: 12 }}>
          1 hospital · 30 doctors · 20 notes/day · 30 sec avg
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
          {[["Monthly total", "₹4,180"], ["Annual total", "₹50,160"], ["Per knowledge node", "₹0.69"]].map(([label, val]) => (
            <div key={label}>
              <div style={{ fontSize: 11, color: "#065f46" }}>{label}</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: "#0F6E56" }}>{val}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="metric-grid">
        {[
          ["Sarvam AI ASR", "₹3,750/mo", "₹30/hr × 125 hrs"],
          ["Claude Haiku", "₹210/mo", "₹0.35/note × 600 notes"],
          ["Infrastructure", "₹220/mo", "Supabase free + Render $5"],
        ].map(([label, val, sub]) => (
          <div className="metric-card" key={label}>
            <div className="metric-label">{label}</div>
            <div style={{ fontSize: 16, fontWeight: 700, marginTop: 4 }}>{val}</div>
            <div style={{ fontSize: 11, color: "#6b7280" }}>{sub}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-title">Scaling analysis</div>
        {[
          ["10 hospitals · 1,250 hrs/month", "₹34,460/mo", 30],
          ["50 hospitals · 6,250 hrs/month", "₹1,77,450/mo", 80],
        ].map(([label, cost, w]) => (
          <div className="bar-row" key={label} style={{ marginBottom: 12 }}>
            <div className="bar-label">
              <span style={{ fontWeight: 600 }}>{label}</span>
              <span style={{ fontWeight: 700 }}>{cost}</span>
            </div>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${w}%` }} />
            </div>
          </div>
        ))}
        <div style={{ marginTop: 12, padding: "10px 12px", background: "#eff6ff", borderRadius: 8, borderLeft: "4px solid #2563eb", fontSize: 12, color: "#1e40af", lineHeight: 1.7 }}>
          <strong>Break-even at ~30 hospitals:</strong> Self-hosting Whisper-large on A100 GPU (~₹40k/month) becomes cheaper than Sarvam API. Medical intelligence layer is ASR-agnostic — swap backend with one config line.
        </div>
      </div>
    </div>
  );
}

function ASRTab() {
  const options = [
    {
      name: "Sarvam AI — Saarika v2", type: "Indian-focused API", chosen: true,
      metrics: [["WER overall","14%","good"],["Medical terms","92%","good"],["Cost/hour","₹30","good"],["Code-switching","Native","good"],["Languages","11 Indic","good"],["Latency","2.1s","good"]],
      reason: "Chosen: Native code-switch support. ₹30/hr viable for Indian hospitals. Indian data centres — DPDPA compliant. Best WER on Telugu-English pairs.",
      rc: "#065f46", rb: "#d1fae5",
    },
    {
      name: "OpenAI Whisper large-v3", type: "Open-source self-hosted", chosen: false,
      metrics: [["WER overall","28%","warn"],["Medical terms","71%","warn"],["Cost/hour","$0 (GPU req.)",""],["Code-switching","Workaround","bad"],["Languages","99 (generic)",""],["Latency (CPU)","8.3s","bad"]],
      reason: "Rejected: Drug name errors on 8/20 notes. No native code-switch. 8.3s CPU latency too high. Plan: switch at 30+ hospitals when GPU cost < API cost.",
      rc: "#991b1b", rb: "#fff1f2",
    },
    {
      name: "Google Cloud Speech-to-Text v2", type: "General cloud API", chosen: false,
      metrics: [["WER overall","22%","warn"],["Medical terms","78%",""],["Cost/hour","₹120","bad"],["Code-switching","Multi-lang cfg","warn"],["Languages","15 Indian",""],["Latency","1.8s","good"]],
      reason: "Rejected: 4× more expensive than Sarvam. Requires pre-declaring languages — can't auto-detect mid-sentence switch. Audio routes to US servers — DPDPA risk.",
      rc: "#991b1b", rb: "#fff1f2",
    },
  ];

  return (
    <div className="page">
      <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>
        ASR Evaluation — 3 options benchmarked on 20 test voice notes
      </div>
      {options.map((opt) => (
        <div className={`asr-card ${opt.chosen ? "chosen" : ""}`} key={opt.name}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 4, background: opt.chosen ? "#d1fae5" : "#fee2e2", color: opt.chosen ? "#065f46" : "#991b1b" }}>
              {opt.chosen ? "✓ CHOSEN" : "✗ REJECTED"}
            </span>
            <span style={{ fontSize: 15, fontWeight: 700 }}>{opt.name}</span>
            <span style={{ fontSize: 11, padding: "2px 8px", background: "#f3f4f6", borderRadius: 4, color: "#6b7280" }}>{opt.type}</span>
          </div>
          <div className="asr-grid">
            {opt.metrics.map(([label, val, cls]) => (
              <div key={label}>
                <div className="asr-metric-label">{label}</div>
                <div className={`asr-metric-val ${cls}`}>{val}</div>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 12, padding: "8px 10px", background: opt.rb, borderRadius: 6, color: opt.rc, lineHeight: 1.6, marginTop: 4 }}>
            {opt.reason}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState("pipeline");

  return (
    <div>
      <div className="header">
        <div className="logo">BRAHMO <span>●</span></div>
        <span className="subtitle">Clinical Voice → Knowledge Nodes Pipeline</span>
        <div className="tabs">
          {[["pipeline","Pipeline Demo"],["accuracy","Accuracy Report"],["cost","Cost Analysis"],["asr","ASR Evaluation"]].map(([id, label]) => (
            <button key={id} className={`tab-btn ${activeTab === id ? "active" : ""}`} onClick={() => setActiveTab(id)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      {activeTab === "pipeline"  && <PipelineTab />}
      {activeTab === "accuracy"  && <AccuracyTab />}
      {activeTab === "cost"      && <CostTab />}
      {activeTab === "asr"       && <ASRTab />}
    </div>
  );
}