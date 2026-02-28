import { useState, useEffect, useRef } from "react";

const API_URL = "http://localhost:8000/similarity";

function ScoreRing({ score, visible }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (visible ? score : 0) * circumference;

  const getColor = (s) => {
    if (s >= 0.85) return "#34d399";
    if (s >= 0.65) return "#f472b6";
    if (s >= 0.40) return "#f59e0b";
    return "#f87171";
  };

  const color = getColor(score);

  return (
    <div className="relative flex items-center justify-center" style={{ width: 140, height: 140 }}>
      <svg width="140" height="140" style={{ position: "absolute", transform: "rotate(-90deg)" }}>
        <circle cx="70" cy="70" r={radius} fill="none" stroke="#1e293b" strokeWidth="10" />
        <circle
          cx="70" cy="70" r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: "stroke-dashoffset 1.2s cubic-bezier(0.34, 1.56, 0.64, 1), stroke 0.5s ease",
            filter: `drop-shadow(0 0 8px ${color}88)`,
          }}
        />
      </svg>
      <div className="flex flex-col items-center z-10">
        <span style={{ color, fontFamily: "'Space Mono', monospace", fontSize: "1.8rem", fontWeight: 700, lineHeight: 1, transition: "color 0.5s" }}>
          {visible ? Math.round(score * 100) : "--"}
        </span>
        <span style={{ color: "#64748b", fontSize: "0.7rem", fontFamily: "'Space Mono', monospace", letterSpacing: "0.1em" }}>SCORE</span>
      </div>
    </div>
  );
}

function InterpretBadge({ label }) {
  const map = {
    "Very High Similarity": { bg: "#064e3b", text: "#34d399", dot: "#34d399" },
    "High Similarity": { bg: "#4a103a", text: "#f472b6", dot: "#f472b6" },
    "Moderate Similarity": { bg: "#451a03", text: "#f59e0b", dot: "#f59e0b" },
    "Low Similarity": { bg: "#450a0a", text: "#f87171", dot: "#f87171" },
  };
  const style = map[label] || map["Low Similarity"];
  return (
    <span style={{
      background: style.bg,
      color: style.text,
      borderRadius: "999px",
      padding: "4px 16px",
      fontSize: "0.78rem",
      fontFamily: "'Space Mono', monospace",
      letterSpacing: "0.05em",
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
    }}>
      <span style={{ width: 7, height: 7, borderRadius: "50%", background: style.dot, display: "inline-block", boxShadow: `0 0 6px ${style.dot}` }} />
      {label}
    </span>
  );
}

function BarCompare({ score, visible }) {
  const pct = visible ? Math.round(score * 100) : 0;
  const getColor = (s) => {
    if (s >= 0.85) return "#34d399";
    if (s >= 0.65) return "#f472b6";
    if (s >= 0.40) return "#f59e0b";
    return "#f87171";
  };
  const c = getColor(score);
  return (
    <div style={{ width: "100%", marginTop: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ fontSize: "0.7rem", color: "#475569", fontFamily: "'Space Mono', monospace", letterSpacing: "0.08em" }}>SIMILARITY</span>
        <span style={{ fontSize: "0.7rem", color: c, fontFamily: "'Space Mono', monospace" }}>{pct}%</span>
      </div>
      <div style={{ height: 6, background: "#1e293b", borderRadius: 99, overflow: "hidden" }}>
        <div style={{
          height: "100%",
          width: `${pct}%`,
          background: `linear-gradient(90deg, ${c}88, ${c})`,
          borderRadius: 99,
          transition: "width 1.2s cubic-bezier(0.34, 1.56, 0.64, 1)",
          boxShadow: `0 0 8px ${c}66`,
        }} />
      </div>
    </div>
  );
}

export default function SimilarityChecker() {
  const [text1, setText1] = useState("");
  const [text2, setText2] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [animateResult, setAnimateResult] = useState(false);

  const handleCheck = async () => {
    if (!text1.trim() || !text2.trim()) {
      setError("Please enter both texts before checking.");
      return;
    }
    setError("");
    setLoading(true);
    setAnimateResult(false);
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text1, text2 }),
      });
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      setResult(data);
      setTimeout(() => setAnimateResult(true), 80);
    } catch (e) {
      setError("Could not reach the API. Make sure your backend is running on localhost:8000.");
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setText1(""); setText2(""); setResult(null); setError(""); setAnimateResult(false);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@400;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0d0a12; }
        ::selection { background: #ec489922; color: #e2e8f0; }
        textarea:focus { outline: none; }

        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .card { animation: fadeSlideUp 0.5s ease both; }
        .result-card { animation: fadeSlideUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .textarea-wrap:focus-within .label-tag { color: #f472b6; }
        .check-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 8px 32px #ec489944 !important; }
        .check-btn:active:not(:disabled) { transform: translateY(0); }
        .check-btn { transition: all 0.2s ease; }
      `}</style>

      <div style={{
        minHeight: "100vh",
        background: "#0d0a12",
        fontFamily: "'Syne', sans-serif",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 16px",
      }}>

        {/* Static geometric background */}
        <svg style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 0 }} xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#ffffff05" strokeWidth="1" />
            </pattern>
            <radialGradient id="glow1" cx="50%" cy="30%" r="50%">
              <stop offset="0%" stopColor="#ec489915" />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>
            <radialGradient id="glow2" cx="20%" cy="80%" r="40%">
              <stop offset="0%" stopColor="#a21caf0d" />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          <rect width="100%" height="100%" fill="url(#glow1)" />
          <rect width="100%" height="100%" fill="url(#glow2)" />
          {/* Decorative circles */}
          <circle cx="10%" cy="15%" r="120" fill="none" stroke="#ec489908" strokeWidth="1" />
          <circle cx="10%" cy="15%" r="80" fill="none" stroke="#ec489910" strokeWidth="1" />
          <circle cx="90%" cy="85%" r="150" fill="none" stroke="#a21caf08" strokeWidth="1" />
          <circle cx="90%" cy="85%" r="100" fill="none" stroke="#a21caf0a" strokeWidth="1" />
          <circle cx="85%" cy="10%" r="60" fill="none" stroke="#f472b608" strokeWidth="1" />
          <circle cx="15%" cy="90%" r="90" fill="none" stroke="#f472b606" strokeWidth="1" />
          {/* Corner diamonds */}
          <polygon points="0,0 40,0 0,40" fill="#ec489906" />
          <polygon points="100%,100% calc(100% - 40px),100% 100%,calc(100% - 40px)" fill="#a21caf06" />
          {/* Thin diagonal lines */}
          <line x1="0" y1="30%" x2="30%" y2="0" stroke="#ec489906" strokeWidth="1" />
          <line x1="70%" y1="100%" x2="100%" y2="70%" stroke="#ec489906" strokeWidth="1" />
        </svg>

        {/* Ambient glow */}
        <div style={{
          position: "fixed", top: "15%", left: "50%", transform: "translateX(-50%)",
          width: 700, height: 350, borderRadius: "50%",
          background: "radial-gradient(ellipse, #ec489910 0%, transparent 70%)",
          pointerEvents: "none", zIndex: 0,
        }} />

        <div style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 780 }}>

          {/* Header */}
          <div className="card" style={{ textAlign: "center", marginBottom: 40, animationDelay: "0s" }}>
            <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.2rem)", fontWeight: 800, color: "#f1f5f9", lineHeight: 1.1, marginBottom: 0 }}>
              Text Similarity{" "}
              <span style={{ background: "linear-gradient(90deg, #ec4899, #a21caf)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Checker</span>
            </h1>
          </div>

          {/* Text Input Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
            {[
              { label: "TEXT A", value: text1, set: setText1, delay: "0.1s", placeholder: "Paste your first document, sentence, or paragraph here..." },
              { label: "TEXT B", value: text2, set: setText2, delay: "0.2s", placeholder: "Paste your second document, sentence, or paragraph here..." },
            ].map(({ label, value, set, delay, placeholder }) => (
              <div key={label} className="card textarea-wrap" style={{
                animationDelay: delay,
                background: "#130e1a",
                border: "1px solid #2a1f35",
                borderRadius: 16,
                padding: 20,
                transition: "border-color 0.2s",
              }}>
                <div className="label-tag" style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: "0.65rem",
                  color: "#334155",
                  letterSpacing: "0.18em",
                  marginBottom: 10,
                  transition: "color 0.2s",
                }}>{label}</div>
                <textarea
                  value={value}
                  onChange={e => set(e.target.value)}
                  placeholder={placeholder}
                  rows={6}
                  style={{
                    width: "100%",
                    background: "transparent",
                    border: "none",
                    color: "#cbd5e1",
                    fontSize: "0.9rem",
                    lineHeight: 1.7,
                    resize: "none",
                    fontFamily: "'Syne', sans-serif",
                  }}
                />
                <div style={{ marginTop: 8, display: "flex", justifyContent: "flex-end" }}>
                  <span style={{ fontFamily: "'Space Mono', monospace", fontSize: "0.62rem", color: "#1e293b" }}>
                    {value.length} chars
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div style={{
              background: "#450a0a", border: "1px solid #7f1d1d", borderRadius: 10,
              padding: "12px 18px", marginBottom: 16, color: "#fca5a5",
              fontFamily: "'Space Mono', monospace", fontSize: "0.78rem",
            }}>
              ⚠ {error}
            </div>
          )}

          {/* Buttons */}
          <div className="card" style={{ display: "flex", gap: 12, marginBottom: 28, animationDelay: "0.3s" }}>
            <button
              className="check-btn"
              onClick={handleCheck}
              disabled={loading}
              style={{
                flex: 1,
                padding: "14px 24px",
                background: loading ? "#1e1628" : "linear-gradient(135deg, #db2777, #a21caf)",
                border: "none",
                borderRadius: 12,
                color: "#fff",
                fontSize: "0.95rem",
                fontWeight: 700,
                fontFamily: "'Syne', sans-serif",
                cursor: loading ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                boxShadow: "0 4px 24px #db277733",
              }}
            >
              {loading ? (
                <>
                  <div style={{
                    width: 18, height: 18, border: "2px solid #3d1f35",
                    borderTopColor: "#f472b6", borderRadius: "50%",
                    animation: "spin 0.7s linear infinite",
                  }} />
                  Analyzing...
                </>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
                  Check Similarity
                </>
              )}
            </button>
            <button
              onClick={handleClear}
              style={{
                padding: "14px 20px",
                background: "transparent",
                border: "1px solid #2a1f35",
                borderRadius: 12,
                color: "#475569",
                fontSize: "0.85rem",
                fontFamily: "'Syne', sans-serif",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
              onMouseEnter={e => { e.target.style.borderColor = "#334155"; e.target.style.color = "#94a3b8"; }}
              onMouseLeave={e => { e.target.style.borderColor = "#1e293b"; e.target.style.color = "#475569"; }}
            >
              Clear
            </button>
          </div>

          {/* Result */}
          {result && (
            <div className="result-card" style={{
              background: "#130e1a",
              border: "1px solid #2a1f35",
              borderRadius: 20,
              padding: 32,
              display: "flex",
              alignItems: "center",
              gap: 32,
              flexWrap: "wrap",
            }}>
              <ScoreRing score={result.similarity_score} visible={animateResult} />

              <div style={{ flex: 1, minWidth: 200 }}>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "0.62rem", color: "#334155", letterSpacing: "0.15em", marginBottom: 6 }}>RESULT</div>
                  <InterpretBadge label={result.interpretation} />
                </div>
                <BarCompare score={result.similarity_score} visible={animateResult} />
                <p style={{ marginTop: 14, color: "#475569", fontSize: "0.8rem", lineHeight: 1.6 }}>
                  The two texts share a cosine similarity of{" "}
                  <span style={{ color: "#94a3b8", fontFamily: "'Space Mono', monospace" }}>{result.similarity_score}</span>{" "}
                  based on their BERT sentence embeddings.
                </p>
              </div>

              {/* Snippets */}
              <div style={{ width: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 8 }}>
                {[{ label: "TEXT A", t: result.text1 }, { label: "TEXT B", t: result.text2 }].map(({ label, t }) => (
                  <div key={label} style={{
                    background: "#0d0a12",
                    border: "1px solid #2a1f35",
                    borderRadius: 10,
                    padding: "12px 14px",
                  }}>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "0.6rem", color: "#334155", letterSpacing: "0.15em", marginBottom: 6 }}>{label}</div>
                    <p style={{ color: "#475569", fontSize: "0.82rem", lineHeight: 1.6, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                      {t}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer */}
          <div style={{ textAlign: "center", marginTop: 32, fontFamily: "'Space Mono', monospace", fontSize: "0.62rem", color: "#1e293b", letterSpacing: "0.1em" }}>
            BERT · COSINE SIMILARITY · FASTAPI · REACT
          </div>
        </div>
      </div>
    </>
  );
}
