const API_BASE = process.env.REACT_APP_API_BASE || "http://localhost:4000/api";

async function apiRequest(path, method = "POST", body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed with ${res.status}`);
  }
  return res.json();
}




import React, { useState, useEffect, useRef } from "react";

/**
 * Default risk configuration used by evaluateRisk.
 */
const defaultRiskConfig = {
  feverHigh: 101,
  feverLow: 100.5,
  painHigh: 7,
  painModerateMin: 5,
  podNoBowel: 3,
};

/**
 * Evaluate post-op risk with nuance: return both a level and the reasons
 */
function evaluateRisk(
  { tempF, pain, canDrink, bowelStatus, pod },
  config = defaultRiskConfig
) {
  const t = Number(tempF);
  const p = Number(pain);
  const reasons = [];

  if (t >= config.feverHigh) {
    reasons.push(`Fever ≥ ${config.feverHigh}°F`);
  } else if (t >= config.feverLow) {
    reasons.push(`Low-grade fever ≥ ${config.feverLow}°F`);
  }

  if (p >= config.painHigh) {
    reasons.push(`Pain ${config.painHigh}/10 or higher`);
  } else if (p >= config.painModerateMin) {
    reasons.push(
      `Moderate pain ${config.painModerateMin}–${config.painHigh - 1}/10`
    );
  }

  if (canDrink === "no") {
    reasons.push("Unable to drink fluids");
  }

  if (bowelStatus === "noGasNoBm" && pod >= config.podNoBowel) {
    reasons.push(`No gas/BM by POD ${config.podNoBowel} or later`);
  }

  let level = "Low";
  if (
    t >= config.feverHigh ||
    canDrink === "no" ||
    (bowelStatus === "noGasNoBm" && pod >= config.podNoBowel)
  ) {
    level = "High";
  } else if (t >= config.feverLow || p >= config.painHigh || reasons.length >= 2) {
    level = "Moderate";
  }

  return {
    level,
    reasons,
  };
}

/**
 * Pre-op optimization evaluation: simple rule set
 */
function evaluatePreopOptimization(form) {
  const reasons = [];
  const surgery = (form.surgeryType || "").toLowerCase();
  const isHernia =
    surgery.includes("hernia") || surgery.includes("inguinal hernia");

  if (form.smoking === "yes") {
    reasons.push(
      "Active smoker — recommend cessation at least 4 weeks before surgery."
    );
  }
  if (form.bpControlled === "no") {
    reasons.push("Blood pressure not well controlled.");
  }
  if (form.diabetesControlled === "no") {
    reasons.push("Diabetes not well controlled.");
  }

  let status = "Optimized";
  if (reasons.length === 1) {
    status = "Some optimization needed";
  } else if (reasons.length >= 2) {
    status = "Needs significant optimization";
  }

  // Long-term hernia follow-up
  if (isHernia) {
    reasons.push(
      "Plan long-term hernia recurrence surveillance every 6 months."
    );
  }

  return { status, reasons, isHernia };
}

const baseStyles = {
  app: {
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
    padding: "16px",
    maxWidth: "480px",
    margin: "0 auto",
    backgroundColor: "#f7f7f7",
    minHeight: "100vh",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: "12px",
    padding: "16px",
    marginBottom: "12px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
  },
  title: {
    fontSize: "20px",
    fontWeight: 600,
    marginBottom: "8px",
  },
  subtitle: {
    fontSize: "14px",
    color: "#666",
    marginBottom: "8px",
  },
  button: {
    padding: "10px 14px",
    borderRadius: "8px",
    border: "none",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: 500,
    marginRight: "8px",
    marginBottom: "8px",
    backgroundColor: "#2563eb",
    color: "#ffffff",
  },
  secondaryButton: {
    padding: "8px 12px",
    borderRadius: "8px",
    border: "1px solid #d4d4d4",
    backgroundColor: "#ffffff",
    cursor: "pointer",
    fontSize: "13px",
    marginRight: "8px",
    marginBottom: "8px",
  },
  input: {
    width: "100%",
    padding: "8px 10px",
    borderRadius: "8px",
    border: "1px solid #d4d4d4",
    marginTop: "4px",
    marginBottom: "12px",
    fontSize: "14px",
  },
  label: {
    fontSize: "14px",
    fontWeight: 500,
    marginBottom: "4px",
    display: "block",
  },
  pillRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    marginBottom: "12px",
  },
  pill: (active) => ({
    padding: "6px 10px",
    borderRadius: "999px",
    border: active ? "1px solid #2563eb" : "1px solid #d4d4d4",
    backgroundColor: active ? "rgba(37,99,235,0.08)" : "#ffffff",
    cursor: "pointer",
    fontSize: "13px",
  }),
  riskBadge: (risk) => {
    let bg = "#e5e7eb";
    let color = "#111827";
    if (risk === "High" || risk === "HIGH") {
      bg = "#fee2e2";
      color = "#991b1b";
    } else if (risk === "Moderate" || risk === "MODERATE") {
      bg = "#fef9c3";
      color = "#854d0e";
    } else if (risk === "Low" || risk === "LOW") {
      bg = "#dcfce7";
      color = "#166534";
    }
    return {
      display: "inline-block",
      padding: "4px 10px",
      borderRadius: "999px",
      fontSize: "12px",
      fontWeight: 600,
      backgroundColor: bg,
      color,
    };
  },
  link: {
    fontSize: "13px",
    color: "#2563eb",
    cursor: "pointer",
    textDecoration: "underline",
    marginTop: "8px",
    display: "inline-block",
  },
  sectionTitle: {
    fontSize: "16px",
    fontWeight: 600,
    margin: "8px 0",
  },
  smallText: {
    fontSize: "13px",
    color: "#4b5563",
  },
  listItem: {
    fontSize: "13px",
    marginBottom: "4px",
  },
  tabsRow: {
    display: "flex",
    gap: "8px",
    marginBottom: "8px",
  },
  tab: (active) => ({
    flex: 1,
    textAlign: "center",
    padding: "8px 0",
    borderRadius: "999px",
    fontSize: "13px",
    cursor: "pointer",
    border: active ? "1px solid #2563eb" : "1px solid #e5e7eb",
    backgroundColor: active ? "rgba(37,99,235,0.08)" : "#ffffff",
    fontWeight: active ? 600 : 400,
  }),
};

/**
 * Heart rate monitor using rear camera + flash (when available)
 */
const SAMPLE_WINDOW_MS = 10000; // 10s window
const MIN_BPM = 40;
const MAX_BPM = 180;

function HeartRateMonitor({ value, onChange }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [measuring, setMeasuring] = useState(false);
  const [error, setError] = useState("");
  const [internalBpm, setInternalBpm] = useState(value || null);

  const samplesRef = useRef([]); // { t, v }
  const frameReqRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    return () => {
      // cleanup on unmount
      stopMeasurement();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function startMeasurement() {
    if (measuring) return;
    setError("");
    setMeasuring(true);
    samplesRef.current = [];
    setInternalBpm(null);

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });
      streamRef.current = mediaStream;
      const videoEl = videoRef.current;
      if (!videoEl) throw new Error("Video element missing");

      videoEl.srcObject = mediaStream;
      await enableTorchIfAvailable(mediaStream);

      await videoEl.play();
      processFrame();
    } catch (err) {
      console.error("Error accessing camera", err);
      setError("Camera error. Check permissions and try again.");
      setMeasuring(false);
      stopMeasurement();
    }
  }

  function stopMeasurement() {
    setMeasuring(false);

    if (frameReqRef.current) {
      cancelAnimationFrame(frameReqRef.current);
      frameReqRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }

  async function enableTorchIfAvailable(mediaStream) {
    try {
      const track = mediaStream.getVideoTracks()[0];
      const capabilities = track.getCapabilities?.();
      if (capabilities && capabilities.torch) {
        await track.applyConstraints({ advanced: [{ torch: true }] });
      }
    } catch (e) {
      // torch not available, ignore
      console.log("Torch not available", e);
    }
  }

  function processFrame() {
    const videoEl = videoRef.current;
    const canvasEl = canvasRef.current;
    if (!videoEl || !canvasEl || !measuring) return;

    const ctx = canvasEl.getContext("2d");
    canvasEl.width = videoEl.videoWidth || 640;
    canvasEl.height = videoEl.videoHeight || 480;

    ctx.drawImage(videoEl, 0, 0, canvasEl.width, canvasEl.height);

    // sample a small central region and compute average red channel
    const regionSize = 50;
    const cx = canvasEl.width / 2 - regionSize / 2;
    const cy = canvasEl.height / 2 - regionSize / 2;

    const imageData = ctx.getImageData(cx, cy, regionSize, regionSize);
    let sum = 0;
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i]; // red channel
      sum += r;
    }
    const avg = sum / (data.length / 4);
    const now = performance.now();

    const samples = samplesRef.current;
    samples.push({ t: now, v: avg });

    // keep only last SAMPLE_WINDOW_MS
    const cutoff = now - SAMPLE_WINDOW_MS;
    while (samples.length && samples[0].t < cutoff) {
      samples.shift();
    }

    if (samples.length > 20) {
      const bpm = estimateBpm(samples);
      if (bpm && bpm >= MIN_BPM && bpm <= MAX_BPM) {
        const rounded = Math.round(bpm);
        setInternalBpm(rounded);
        onChange?.(rounded);
      }
    }

    frameReqRef.current = requestAnimationFrame(processFrame);
  }

  function estimateBpm(samples) {
    const values = samples.map((s) => s.v);
    const times = samples.map((s) => s.t);

    const mean =
      values.reduce((acc, v) => acc + v, 0) / (values.length || 1);
    const detrended = values.map((v) => v - mean);

    // simple moving average smoothing
    const window = 3;
    const smooth = detrended.map((v, i) => {
      let s = 0;
      let n = 0;
      for (let k = -window; k <= window; k++) {
        const idx = i + k;
        if (idx >= 0 && idx < detrended.length) {
          s += detrended[idx];
          n++;
        }
      }
      return s / (n || 1);
    });

    const avgAbs =
      smooth.reduce((acc, v) => acc + Math.abs(v), 0) /
      (smooth.length || 1);
    const threshold = avgAbs * 0.7;

    const peakTimes = [];
    for (let i = 1; i < smooth.length - 1; i++) {
      if (
        smooth[i] > smooth[i - 1] &&
        smooth[i] > smooth[i + 1] &&
        smooth[i] > threshold
      ) {
        peakTimes.push(times[i]);
      }
    }

    if (peakTimes.length < 2) return null;
    const durationMs = times[times.length - 1] - times[0];
    const durationSec = durationMs / 1000;
    if (durationSec < 5) return null;

    const beats = peakTimes.length;
    const bpm = (beats / durationSec) * 60;
    return bpm;
  }

  return (
    <div style={{ marginTop: "8px" }}>
      <div style={baseStyles.label}>Heart rate (camera-based)</div>
      <p style={baseStyles.smallText}>
        Place your fingertip over the rear camera &amp; flash, then tap{" "}
        <strong>{measuring ? "Stop" : "Start"}</strong>. Hold still for about 10 seconds.
      </p>
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <button
          type="button"
          style={baseStyles.secondaryButton}
          onClick={measuring ? stopMeasurement : startMeasurement}
        >
          {measuring ? "Stop" : "Start"}
        </button>
        <span style={baseStyles.smallText}>
          BPM:{" "}
          {internalBpm ? (
            <strong>{internalBpm}</strong>
          ) : (
            <span>--</span>
          )}
        </span>
      </div>
      {error && (
        <p style={{ ...baseStyles.smallText, color: "#991b1b" }}>{error}</p>
      )}

      {/* hidden video/canvas; no need to show in UI */}
      <video
        ref={videoRef}
        style={{ display: "none" }}
        playsInline
        muted
      />
      <canvas
        ref={canvasRef}
        style={{ display: "none" }}
      />
    </div>
  );
}

function App() {
  const [role, setRole] = useState(null); // "patient" | "provider"
  const [phase, setPhase] = useState("postop"); // "preop" | "postop"

  const [patientScreen, setPatientScreen] = useState("home"); // "home" | "checkin" | "whatsNormal" | "done" | "history"
  const [providerScreen, setProviderScreen] = useState("dashboard"); // "dashboard" | "detail" | "config"
  const [selectedPatientIndex, setSelectedPatientIndex] = useState(0);

  const pod = 3; // demo: post-op day 3

  const [riskConfig, setRiskConfig] = useState(defaultRiskConfig);

  // Shared pre-op form (patient + provider see same data in demo)
  // This is explicitly the same case as the M.R. hernia patient in the post-op census.
  const [preopForm, setPreopForm] = useState({
    patient: "M.R.",
    surgeryType: "Inguinal Hernia Repair",
    smoking: "yes",
    bpControlled: "no",
    diabetesControlled: "yes",
  });

  const [patientForm, setPatientForm] = useState({
    pain: 4,
    tempF: 99.1,
    nausea: "no",
    canDrink: "yes",
    bowelStatus: "bm",
    heartRate: null, // new field for camera-based HR
  });

  const [primaryPatient, setPrimaryPatient] = useState({
    initials: "A.J.",
    procedure: "Lap Chole",
    pod,
    risk: "Moderate",
    riskExplanation: ["Moderate pain 5–6/10"],
    lastCheckIn: "Yesterday 9:14 AM",
    missedCheckIn: false,
    checkIns: [
      {
        pod: 1,
        pain: 5,
        tempF: 99.1,
        nausea: "no",
        canDrink: "yes",
        bowelStatus: "bm",
        heartRate: 82,
        risk: "Low",
        riskExplanation: ["Mild pain only"],
      },
      {
        pod: 2,
        pain: 6,
        tempF: 99.8,
        nausea: "no",
        canDrink: "yes",
        bowelStatus: "bm",
        heartRate: 88,
        risk: "Moderate",
        riskExplanation: ["Moderate pain 5–6/10"],
      },
    ],
  });

  const staticPatients = [
    primaryPatient,
    {
      initials: "M.R.",
      procedure: "Inguinal Hernia Repair",
      pod: 1,
      risk: "Low",
      riskExplanation: ["Mild pain only"],
      lastCheckIn: "Today 7:33 AM",
      missedCheckIn: false,
      checkIns: [
        {
          pod: 1,
          pain: 3,
          tempF: 98.7,
          nausea: "no",
          canDrink: "yes",
          bowelStatus: "bm",
          heartRate: 76,
          risk: "Low",
          riskExplanation: ["Mild pain only"],
        },
      ],
    },
    {
      initials: "S.N.",
      procedure: "Colectomy",
      pod: 5,
      risk: "Moderate",
      riskExplanation: ["Moderate pain 5–6/10", "Low-grade fever ≥ 100.5°F"],
      lastCheckIn: "2 days ago",
      missedCheckIn: true, // demo: missed check-in
      checkIns: [
        {
          pod: 3,
          pain: 6,
          tempF: 99.9,
          nausea: "no",
          canDrink: "yes",
          bowelStatus: "gasNoBm",
          heartRate: 94,
          risk: "Moderate",
          riskExplanation: ["Moderate pain 5–6/10"],
        },
        {
          pod: 4,
          pain: 5,
          tempF: 99.5,
          nausea: "no",
          canDrink: "yes",
          bowelStatus: "bm",
          heartRate: 88,
          risk: "Low",
          riskExplanation: ["Improving pain and normal temp"],
        },
      ],
    },
  ];

  // re-sync primary patient with local state
  const patients = [primaryPatient, ...staticPatients.slice(1)];

  function handleSubmitCheckIn(e) {
    e.preventDefault();
    const { level, reasons } = evaluateRisk(
      { ...patientForm, pod },
      riskConfig
    );
    const timestamp = "Just now";

    const newEntry = {
      pod,
      pain: Number(patientForm.pain),
      tempF: Number(patientForm.tempF),
      nausea: patientForm.nausea,
      canDrink: patientForm.canDrink,
      bowelStatus: patientForm.bowelStatus,
      heartRate: patientForm.heartRate, // include HR in entry
      risk: level,
      riskExplanation: reasons.length ? reasons : ["No concerning signals"],
    };

    const updated = {
      ...primaryPatient,
      risk: level,
      riskExplanation: newEntry.riskExplanation,
      lastCheckIn: timestamp,
      missedCheckIn: false, // cleared because they just checked in
      checkIns: [newEntry, ...primaryPatient.checkIns].slice(0, 7),
    };

    setPrimaryPatient(updated);
    setPatientScreen("done");
  }

  function renderRoleSelection() {
    return (
      <div style={baseStyles.card}>
        <h1 style={baseStyles.title}>Perioperative Demo</h1>
        <p style={baseStyles.subtitle}>
          Select a mode to see the patient or provider experience.
        </p>
        <button
          style={baseStyles.button}
          onClick={() => {
            setRole("patient");
            setPhase("postop");
            setPatientScreen("home");
          }}
        >
          I&apos;m a Patient
        </button>
        <button
          style={baseStyles.secondaryButton}
          onClick={() => {
            setRole("provider");
            setPhase("postop");
            setProviderScreen("dashboard");
          }}
        >
          I&apos;m a Provider
        </button>
        <p style={{ ...baseStyles.smallText, marginTop: "12px" }}>
          This is a demo only. All data is synthetic and stored locally in the
          app.
        </p>
      </div>
    );
  }

  function renderPhaseToggle() {
    return (
      <div style={{ ...baseStyles.tabsRow, marginTop: "4px" }}>
        <div
          style={baseStyles.tab(phase === "preop")}
          onClick={() => setPhase("preop")}
        >
          Pre-op
        </div>
        <div
          style={baseStyles.tab(phase === "postop")}
          onClick={() => setPhase("postop")}
        >
          Post-op
        </div>
      </div>
    );
  }

  // ---------- PATIENT (POST-OP) ----------

  function renderPatientTabs() {
    return (
      <div style={baseStyles.tabsRow}>
        <div
          style={baseStyles.tab(
            patientScreen === "home" || patientScreen === "done"
          )}
          onClick={() => setPatientScreen("home")}
        >
          Overview
        </div>
        <div
          style={baseStyles.tab(patientScreen === "history")}
          onClick={() => setPatientScreen("history")}
        >
          History
        </div>
      </div>
    );
  }

  function renderPatientHome() {
    return (
      <>
        {renderPatientTabs()}
        <div style={baseStyles.card}>
          <div style={baseStyles.subtitle}>
            Day {primaryPatient.pod} after your surgery
          </div>
          <div style={baseStyles.title}>Good morning, Alex!</div>
          <p style={baseStyles.smallText}>
            Last check-in: {primaryPatient.lastCheckIn}
          </p>
          <p style={{ ...baseStyles.smallText, marginTop: "4px" }}>
            Current risk flag for your care team:
          </p>
          <div style={{ marginTop: "4px", marginBottom: "8px" }}>
            <span style={baseStyles.riskBadge(primaryPatient.risk)}>
              {primaryPatient.risk}
            </span>
          </div>
          {primaryPatient.riskExplanation &&
            primaryPatient.riskExplanation.length > 0 && (
              <ul style={{ paddingLeft: "18px", marginTop: "4px" }}>
                {primaryPatient.riskExplanation.map((r, idx) => (
                  <li key={idx} style={baseStyles.listItem}>
                    {r}
                  </li>
                ))}
              </ul>
            )}
          <button
            style={{ ...baseStyles.button, marginTop: "8px" }}
            onClick={() => setPatientScreen("checkin")}
          >
            Daily Check-In (2 min)
          </button>
        </div>

        <div style={baseStyles.card}>
          <div style={baseStyles.sectionTitle}>Today&apos;s focus</div>
          <ul style={{ paddingLeft: "18px", marginTop: "4px" }}>
            <li style={baseStyles.listItem}>Short walks during the day</li>
            <li style={baseStyles.listItem}>Keep sipping fluids regularly</li>
            <li style={baseStyles.listItem}>
              Pay attention to how your incision looks and feels
            </li>
          </ul>
        </div>

        <div style={baseStyles.card}>
          <div style={baseStyles.sectionTitle}>What&apos;s normal?</div>
          <p style={baseStyles.smallText}>
            Mild redness near the incision, gas pain, fatigue, and a low-grade
            fever can be common in the first few days.
          </p>
          <span
            style={baseStyles.link}
            onClick={() => setPatientScreen("whatsNormal")}
          >
            View more about what&apos;s normal
          </span>
        </div>
      </>
    );
  }

  function renderPatientHistory() {
    return (
      <>
        {renderPatientTabs()}
        <div style={baseStyles.card}>
          <div style={baseStyles.title}>Recovery History</div>
          <p style={baseStyles.smallText}>
            Recent days and how your pain, temperature, heart rate, and risk
            flag have been trending.
          </p>
          <ul style={{ paddingLeft: "18px", marginTop: "8px" }}>
            {primaryPatient.checkIns.map((c, idx) => (
              <li key={idx} style={{ marginBottom: "6px" }}>
                <div style={{ fontSize: "13px", fontWeight: 600 }}>
                  POD {c.pod} —{" "}
                  <span style={baseStyles.riskBadge(c.risk)}>{c.risk}</span>
                </div>
                <div style={baseStyles.smallText}>
                  Pain {c.pain}/10, temp {c.tempF}°F,
                  {c.heartRate ? ` HR ${c.heartRate} bpm,` : ""}{" "}
                  {c.nausea === "yes" ? "nausea" : "no nausea"},{" "}
                  {c.canDrink === "yes"
                    ? "drinking fluids"
                    : "not drinking fluids"}
                </div>
                {c.riskExplanation && c.riskExplanation.length > 0 && (
                  <ul style={{ paddingLeft: "16px", marginTop: "2px" }}>
                    {c.riskExplanation.map((r, i) => (
                      <li key={i} style={baseStyles.listItem}>
                        {r}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>
      </>
    );
  }

  function renderPatientCheckIn() {
    return (
      <form style={baseStyles.card} onSubmit={handleSubmitCheckIn}>
        <div style={baseStyles.title}>Daily Check-In</div>
        <p style={baseStyles.smallText}>
          This takes about a minute. Your responses help your care team see how
          you&apos;re doing.
        </p>

        <label style={baseStyles.label}>
          How is your pain today? (0–10)
          <input
            type="number"
            min="0"
            max="10"
            style={baseStyles.input}
            value={patientForm.pain}
            onChange={(e) =>
              setPatientForm((f) => ({ ...f, pain: e.target.value }))
            }
          />
        </label>

        <label style={baseStyles.label}>
          Temperature (°F)
          <input
            type="number"
            step="0.1"
            style={baseStyles.input}
            value={patientForm.tempF}
            onChange={(e) =>
              setPatientForm((f) => ({ ...f, tempF: e.target.value }))
            }
          />
        </label>

        <div style={{ marginBottom: "12px" }}>
          <div style={baseStyles.label}>Nausea today?</div>
          <div style={baseStyles.pillRow}>
            <div
              style={baseStyles.pill(patientForm.nausea === "no")}
              onClick={() =>
                setPatientForm((f) => ({ ...f, nausea: "no" }))
              }
            >
              No
            </div>
            <div
              style={baseStyles.pill(patientForm.nausea === "yes")}
              onClick={() =>
                setPatientForm((f) => ({ ...f, nausea: "yes" }))
              }
            >
              Yes
            </div>
          </div>
        </div>

        <div style={{ marginBottom: "12px" }}>
          <div style={baseStyles.label}>Able to drink fluids?</div>
          <div style={baseStyles.pillRow}>
            <div
              style={baseStyles.pill(patientForm.canDrink === "yes")}
              onClick={() =>
                setPatientForm((f) => ({ ...f, canDrink: "yes" }))
              }
            >
              Yes
            </div>
            <div
              style={baseStyles.pill(patientForm.canDrink === "no")}
              onClick={() =>
                setPatientForm((f) => ({ ...f, canDrink: "no" }))
              }
            >
              No
            </div>
          </div>
        </div>

        <div style={{ marginBottom: "12px" }}>
          <div style={baseStyles.label}>Bowel function</div>
          <div style={baseStyles.pillRow}>
            <div
              style={baseStyles.pill(patientForm.bowelStatus === "bm")}
              onClick={() =>
                setPatientForm((f) => ({ ...f, bowelStatus: "bm" }))
              }
            >
              Had a bowel movement
            </div>
            <div
              style={baseStyles.pill(patientForm.bowelStatus === "gasNoBm")}
              onClick={() =>
                setPatientForm((f) => ({ ...f, bowelStatus: "gasNoBm" }))
              }
            >
              No BM but passing gas
            </div>
            <div
              style={baseStyles.pill(patientForm.bowelStatus === "noGasNoBm")}
              onClick={() =>
                setPatientForm((f) => ({
                  ...f,
                  bowelStatus: "noGasNoBm",
                }))
              }
            >
              No gas / no BM
            </div>
          </div>
        </div>

        {/* Heart rate capture */}
        <HeartRateMonitor
          value={patientForm.heartRate}
          onChange={(bpm) =>
            setPatientForm((f) => ({ ...f, heartRate: bpm }))
          }
        />

        <button type="submit" style={baseStyles.button}>
          Submit Check-In
        </button>
        <button
          type="button"
          style={baseStyles.secondaryButton}
          onClick={() => setPatientScreen("home")}
        >
          Cancel
        </button>
      </form>
    );
  }

  function renderPatientDone() {
    const latest = primaryPatient.checkIns[0] || {};
    const latestRisk = primaryPatient.risk;
    const reasons = primaryPatient.riskExplanation || [];
    return (
      <>
        {renderPatientTabs()}
        <div style={baseStyles.card}>
          <div style={baseStyles.title}>Check-In Complete</div>
          <p style={baseStyles.smallText}>
            Thank you for checking in today. Your responses have been recorded.
          </p>
          <p style={{ ...baseStyles.smallText, marginTop: "8px" }}>
            Current risk flag for your care team:
          </p>
          <div style={{ marginTop: "4px", marginBottom: "8px" }}>
            <span style={baseStyles.riskBadge(latestRisk)}>{latestRisk}</span>
          </div>
          {latest.heartRate && (
            <p style={baseStyles.smallText}>
              Heart rate recorded: <strong>{latest.heartRate} bpm</strong>
            </p>
          )}
          {reasons.length > 0 && (
            <>
              <p style={{ ...baseStyles.smallText, marginTop: "8px" }}>
                What contributed to this flag:
              </p>
              <ul style={{ paddingLeft: "18px", marginTop: "4px" }}>
                {reasons.map((r, idx) => (
                  <li key={idx} style={baseStyles.listItem}>
                    {r}
                  </li>
                ))}
              </ul>
            </>
          )}
          <p style={{ ...baseStyles.smallText, marginTop: "8px" }}>
            Your care team reviews these patterns. For urgent issues, follow the
            instructions you received at discharge.
          </p>
          <button
            style={{ ...baseStyles.button, marginTop: "12px" }}
            onClick={() => setPatientScreen("home")}
          >
            Back to Home
          </button>
        </div>
      </>
    );
  }

  function renderWhatsNormal() {
    return (
      <div style={baseStyles.card}>
        <div style={baseStyles.title}>What&apos;s Normal?</div>
        <p style={baseStyles.smallText}>
          In the first few days after surgery, many people experience:
        </p>
        <ul style={{ paddingLeft: "18px", marginTop: "6px" }}>
          <li style={baseStyles.listItem}>Mild redness near the incision</li>
          <li style={baseStyles.listItem}>Gas pain or bloating</li>
          <li style={baseStyles.listItem}>Feeling tired or low energy</li>
          <li style={baseStyles.listItem}>
            Low-grade fever (less than {riskConfig.feverLow}°F)
          </li>
          <li style={baseStyles.listItem}>Decreased appetite</li>
        </ul>
        <p style={{ ...baseStyles.smallText, marginTop: "8px" }}>
          Your team generally wants to hear about:
        </p>
        <ul style={{ paddingLeft: "18px", marginTop: "6px" }}>
          <li style={baseStyles.listItem}>
            Fever higher than {riskConfig.feverHigh}°F
          </li>
          <li style={baseStyles.listItem}>
            Redness spreading away from the incision
          </li>
          <li style={baseStyles.listItem}>
            Thick, green, or foul-smelling drainage
          </li>
          <li style={baseStyles.listItem}>
            Inability to drink fluids or keep them down
          </li>
          <li style={baseStyles.listItem}>
            Pain that gets worse instead of better over several days
          </li>
        </ul>
        <button
          style={{ ...baseStyles.secondaryButton, marginTop: "10px" }}
          onClick={() => setPatientScreen("home")}
        >
          Back to Home
        </button>
      </div>
    );
  }

  // ---------- PATIENT (PRE-OP OPTIMIZATION) ----------

  function renderPatientPreop() {
    const { status, reasons, isHernia } = evaluatePreopOptimization(preopForm);

    return (
      <>
        <div style={baseStyles.card}>
          <div style={baseStyles.subtitle}>Before your surgery</div>
          <div style={baseStyles.title}>Pre-op Optimization</div>
          <p style={baseStyles.smallText}>
            This screen helps you and your team make sure you&apos;re in the
            best shape possible before surgery.
          </p>

          <p style={{ ...baseStyles.smallText, marginTop: "8px" }}>
            Planned surgery:
          </p>
          <div
            style={{
              fontSize: "14px",
              fontWeight: 600,
              marginBottom: "4px",
            }}
          >
            {preopForm.surgeryType || "TBD"}
          </div>
          {isHernia && (
            <p style={{ ...baseStyles.smallText, marginBottom: "8px" }}>
              Because this is a hernia surgery, your team will also plan
              long-term follow-up every 6 months to watch for recurrence.
            </p>
          )}

          <div style={baseStyles.sectionTitle}>Your optimization status</div>
          <div style={{ marginBottom: "6px" }}>
            <span style={baseStyles.riskBadge(status)}>{status}</span>
          </div>
          {reasons.length > 0 && (
            <ul style={{ paddingLeft: "18px", marginTop: "4px" }}>
              {reasons.map((r, idx) => (
                <li key={idx} style={baseStyles.listItem}>
                  {r}
                </li>
              ))}
            </ul>
          )}

          <div style={baseStyles.sectionTitle}>Quick self-check</div>

          <div style={{ marginBottom: "12px" }}>
            <div style={baseStyles.label}>Do you currently smoke?</div>
            <div style={baseStyles.pillRow}>
              <div
                style={baseStyles.pill(preopForm.smoking === "no")}
                onClick={() =>
                  setPreopForm((f) => ({ ...f, smoking: "no" }))
                }
              >
                No
              </div>
              <div
                style={baseStyles.pill(preopForm.smoking === "yes")}
                onClick={() =>
                  setPreopForm((f) => ({ ...f, smoking: "yes" }))
                }
              >
                Yes
              </div>
            </div>
          </div>

          <div style={{ marginBottom: "12px" }}>
            <div style={baseStyles.label}>Is your blood pressure controlled?</div>
            <div style={baseStyles.pillRow}>
              <div
                style={baseStyles.pill(preopForm.bpControlled === "yes")}
                onClick={() =>
                  setPreopForm((f) => ({ ...f, bpControlled: "yes" }))
                }
              >
                Yes
              </div>
              <div
                style={baseStyles.pill(preopForm.bpControlled === "no")}
                onClick={() =>
                  setPreopForm((f) => ({ ...f, bpControlled: "no" }))
                }
              >
                No / not sure
              </div>
            </div>
          </div>

          <div style={{ marginBottom: "12px" }}>
            <div style={baseStyles.label}>Is your diabetes well controlled?</div>
            <div style={baseStyles.pillRow}>
              <div
                style={baseStyles.pill(preopForm.diabetesControlled === "yes")}
                onClick={() =>
                  setPreopForm((f) => ({ ...f, diabetesControlled: "yes" }))
                }
              >
                Yes
              </div>
              <div
                style={baseStyles.pill(preopForm.diabetesControlled === "no")}
                onClick={() =>
                  setPreopForm((f) => ({ ...f, diabetesControlled: "no" }))
                }
              >
                No / not sure
              </div>
            </div>
          </div>

          <p style={baseStyles.smallText}>
            Talk with your care team about any items flagged above. Small
            changes before surgery can reduce complications and readmissions.
          </p>
        </div>
      </>
    );
  }

  function renderPatient() {
    return (
      <>
        <div style={{ marginBottom: "8px" }}>
          <span
            style={baseStyles.link}
            onClick={() => {
              setRole(null);
            }}
          >
            ⟵ Switch role
          </span>
        </div>
        {renderPhaseToggle()}
        {phase === "postop" && (
          <>
            {patientScreen === "home" && renderPatientHome()}
            {patientScreen === "checkin" && renderPatientCheckIn()}
            {patientScreen === "whatsNormal" && renderWhatsNormal()}
            {patientScreen === "done" && renderPatientDone()}
            {patientScreen === "history" && renderPatientHistory()}
          </>
        )}
        {phase === "preop" && renderPatientPreop()}
      </>
    );
  }

  // ---------- PROVIDER (POST-OP) ----------

  function renderProviderTabs() {
    return (
      <div style={baseStyles.tabsRow}>
        <div
          style={baseStyles.tab(providerScreen === "dashboard")}
          onClick={() => setProviderScreen("dashboard")}
        >
          Dashboard
        </div>
        <div
          style={baseStyles.tab(providerScreen === "detail")}
          onClick={() => setProviderScreen("detail")}
        >
          Detail
        </div>
        <div
          style={baseStyles.tab(providerScreen === "config")}
          onClick={() => setProviderScreen("config")}
        >
          Config
        </div>
      </div>
    );
  }

  function renderProviderDashboard() {
    return (
      <div style={baseStyles.card}>
        <div style={baseStyles.title}>Post-op Census</div>
        <p style={baseStyles.smallText}>
          Quick view of recent surgical patients with simple risk flags,
          missed check-in alerts, and pre-op optimization status for linked
          cases.
        </p>
        <div style={{ marginTop: "8px" }}>
          {patients.map((p, idx) => {
            const isPreopLinked =
              p.initials === preopForm.patient && !!preopForm.surgeryType;
            const preopSnapshot = isPreopLinked
              ? evaluatePreopOptimization(preopForm)
              : null;

            return (
              <div
                key={idx}
                style={{
                  padding: "10px 0",
                  borderBottom:
                    idx === patients.length - 1
                      ? "none"
                      : "1px solid #e5e7eb",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  cursor: "pointer",
                }}
                onClick={() => {
                  setSelectedPatientIndex(idx);
                  setProviderScreen("detail");
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: "14px" }}>
                    {p.initials} · POD {p.pod}
                  </div>
                  <div style={baseStyles.smallText}>{p.procedure}</div>
                  <div style={{ ...baseStyles.smallText, marginTop: "2px" }}>
                    Last check-in: {p.lastCheckIn}
                  </div>
                  {p.missedCheckIn && (
                    <div
                      style={{
                        fontSize: "11px",
                        color: "#991b1b",
                        marginTop: "2px",
                      }}
                    >
                      ⚠ Missed check-in
                    </div>
                  )}
                  {isPreopLinked && preopSnapshot && (
                    <div
                      style={{
                        fontSize: "11px",
                        marginTop: "2px",
                      }}
                    >
                      Pre-op status at surgery:{" "}
                      <strong>{preopSnapshot.status}</strong>
                    </div>
                  )}
                </div>
                <span style={baseStyles.riskBadge(p.risk)}>{p.risk}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  function renderProviderDetail() {
    const p = patients[selectedPatientIndex];
    const latest = p.checkIns[0];
    const isHernia =
      (p.procedure || "").toLowerCase().includes("hernia");

    const isPreopLinked =
      p.initials === preopForm.patient && !!preopForm.surgeryType;
    const preopSummary = isPreopLinked
      ? evaluatePreopOptimization(preopForm)
      : null;

    return (
      <div style={baseStyles.card}>
        <div style={baseStyles.title}>
          {p.initials} · POD {p.pod}
        </div>
        <p style={baseStyles.smallText}>{p.procedure}</p>
        <div style={{ margin: "8px 0" }}>
          <span style={baseStyles.riskBadge(p.risk)}>
            Current risk: {p.risk}
          </span>
        </div>
        {p.missedCheckIn && (
          <p style={{ ...baseStyles.smallText, color: "#991b1b" }}>
            ⚠ Missed daily check-in. Consider outreach.
          </p>
        )}
        {latest && (
          <p style={baseStyles.smallText}>
            Latest check-in: pain {latest.pain}/10, temp {latest.tempF}°F,
            {latest.heartRate ? ` HR ${latest.heartRate} bpm,` : ""}{" "}
            nausea {latest.nausea === "yes" ? "yes" : "no"},{" "}
            {latest.canDrink === "yes" ? "drinking fluids" : "not drinking"}.
          </p>
        )}
        {p.riskExplanation && p.riskExplanation.length > 0 && (
          <>
            <div style={baseStyles.sectionTitle}>Risk drivers</div>
            <ul style={{ paddingLeft: "18px", marginTop: "4px" }}>
              {p.riskExplanation.map((r, idx) => (
                <li key={idx} style={baseStyles.listItem}>
                  {r}
                </li>
              ))}
            </ul>
          </>
        )}

        {preopSummary && (
          <>
            <div style={baseStyles.sectionTitle}>Pre-op optimization summary</div>
            <p style={baseStyles.smallText}>
              Snapshot from the pre-op planning view at time of surgery:
            </p>
            <p style={{ ...baseStyles.smallText, marginTop: "4px" }}>
              Status:{" "}
              <span style={baseStyles.riskBadge(preopSummary.status)}>
                {preopSummary.status}
              </span>
            </p>
            {preopSummary.reasons.length > 0 && (
              <ul style={{ paddingLeft: "18px", marginTop: "4px" }}>
                {preopSummary.reasons.map((r, idx) => (
                  <li key={idx} style={baseStyles.listItem}>
                    {r}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {isHernia && (
          <>
            <div style={baseStyles.sectionTitle}>Long-term hernia follow-up</div>
            <p style={baseStyles.smallText}>
              This patient is enrolled in a hernia recurrence surveillance plan:
            </p>
            <ul style={{ paddingLeft: "18px", marginTop: "4px" }}>
              <li style={baseStyles.listItem}>
                Early visits (2–4 weeks) for wound and pain.
              </li>
              <li style={baseStyles.listItem}>
                Intermediate visit (around 3 months) for function and activity.
              </li>
              <li style={baseStyles.listItem}>
                Ongoing follow-up every 6 months to monitor for recurrence.
              </li>
            </ul>
          </>
        )}

        <div style={baseStyles.sectionTitle}>Recent check-ins</div>
        <ul style={{ paddingLeft: "18px", marginTop: "4px" }}>
          {p.checkIns.map((c, idx) => (
            <li key={idx} style={baseStyles.listItem}>
              POD {c.pod}: pain {c.pain}/10, temp {c.tempF}°F,
              {c.heartRate ? ` HR ${c.heartRate} bpm,` : ""} risk {c.risk}
            </li>
          ))}
        </ul>
        <div style={baseStyles.sectionTitle}>How this is used</div>
        <p style={baseStyles.smallText}>
          This demo shows decision-support only: the system connects pre-op
          optimization with post-op risk (for example, in the hernia case
          above), surfaces structured risk flags and heart rate trends, and
          leaves all decisions to clinicians.
        </p>
        <button
          style={{ ...baseStyles.secondaryButton, marginTop: "10px" }}
          onClick={() => setProviderScreen("dashboard")}
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  function renderProviderConfig() {
    return (
      <div style={baseStyles.card}>
        <div style={baseStyles.title}>Risk Config</div>
        <p style={baseStyles.smallText}>
          Simple site-level thresholds used when flagging patients. Adjust to
          show how the decision-support logic can be tuned.
        </p>

        <label style={baseStyles.label}>
          High fever cutoff (°F)
          <input
            type="number"
            step="0.1"
            style={baseStyles.input}
            value={riskConfig.feverHigh}
            onChange={(e) =>
              setRiskConfig((cfg) => ({
                ...cfg,
                feverHigh: Number(e.target.value || 0),
              }))
            }
          />
        </label>

        <label style={baseStyles.label}>
          Low-grade fever cutoff (°F)
          <input
            type="number"
            step="0.1"
            style={baseStyles.input}
            value={riskConfig.feverLow}
            onChange={(e) =>
              setRiskConfig((cfg) => ({
                ...cfg,
                feverLow: Number(e.target.value || 0),
              }))
            }
          />
        </label>

        <label style={baseStyles.label}>
          High pain threshold (0–10)
          <input
            type="number"
            min="0"
            max="10"
            style={baseStyles.input}
            value={riskConfig.painHigh}
            onChange={(e) =>
              setRiskConfig((cfg) => ({
                ...cfg,
                painHigh: Number(e.target.value || 0),
              }))
            }
          />
        </label>

        <label style={baseStyles.label}>
          Moderate pain lower bound (0–10)
          <input
            type="number"
            min="0"
            max="10"
            style={baseStyles.input}
            value={riskConfig.painModerateMin}
            onChange={(e) =>
              setRiskConfig((cfg) => ({
                ...cfg,
                painModerateMin: Number(e.target.value || 0),
              }))
            }
          />
        </label>

        <label style={baseStyles.label}>
          POD threshold for &quot;no gas/BM&quot; concern
          <input
            type="number"
            min="1"
            style={baseStyles.input}
            value={riskConfig.podNoBowel}
            onChange={(e) =>
              setRiskConfig((cfg) => ({
                ...cfg,
                podNoBowel: Number(e.target.value || 0),
              }))
            }
          />
        </label>

        <p style={baseStyles.smallText}>
          Changes here will apply to new patient check-ins going forward in this
          demo session.
        </p>
      </div>
    );
  }

  // ---------- PROVIDER (PRE-OP: SURGERY TYPE + OPTIMIZATION + HERNIA FOLLOW-UP) ----------

  function renderProviderPreop() {
    const { status, reasons, isHernia } = evaluatePreopOptimization(preopForm);

    return (
      <div style={baseStyles.card}>
        <div style={baseStyles.title}>Pre-op Planning &amp; Optimization</div>
        <p style={baseStyles.smallText}>
          Lightweight view of an upcoming case: set the surgery type, see
          modifiable risk factors, and automatically surface long-term hernia
          follow-up when relevant. This same case appears on the post-op census
          as soon as surgery is completed.
        </p>

        <label style={baseStyles.label}>
          Patient initials
          <input
            type="text"
            style={baseStyles.input}
            value={preopForm.patient}
            onChange={(e) =>
              setPreopForm((f) => ({ ...f, patient: e.target.value }))
            }
          />
        </label>

        <label style={baseStyles.label}>
          Planned surgery type
          <input
            type="text"
            style={baseStyles.input}
            placeholder="e.g., Inguinal Hernia Repair"
            value={preopForm.surgeryType}
            onChange={(e) =>
              setPreopForm((f) => ({ ...f, surgeryType: e.target.value }))
            }
          />
        </label>
        <p style={baseStyles.smallText}>
          Typing any hernia procedure (e.g., &quot;Inguinal Hernia Repair&quot;)
          will automatically attach a q6-month recurrence follow-up plan.
        </p>

        <div style={baseStyles.sectionTitle}>Optimization snapshot</div>
        <div style={{ marginBottom: "6px" }}>
          <span style={baseStyles.riskBadge(status)}>{status}</span>
        </div>
        {reasons.length > 0 && (
          <ul style={{ paddingLeft: "18px", marginTop: "4px" }}>
            {reasons.map((r, idx) => (
              <li key={idx} style={baseStyles.listItem}>
                {r}
              </li>
            ))}
          </ul>
        )}

        <div style={baseStyles.sectionTitle}>Modifiable risk factors</div>

        <div style={{ marginBottom: "12px" }}>
          <div style={baseStyles.label}>Smoking</div>
          <div style={baseStyles.pillRow}>
            <div
              style={baseStyles.pill(preopForm.smoking === "no")}
              onClick={() =>
                setPreopForm((f) => ({ ...f, smoking: "no" }))
              }
            >
              Non-smoker / quit
            </div>
            <div
              style={baseStyles.pill(preopForm.smoking === "yes")}
              onClick={() =>
                setPreopForm((f) => ({ ...f, smoking: "yes" }))
              }
            >
              Active smoker
            </div>
          </div>
        </div>

        <div style={{ marginBottom: "12px" }}>
          <div style={baseStyles.label}>Blood pressure</div>
          <div style={baseStyles.pillRow}>
            <div
              style={baseStyles.pill(preopForm.bpControlled === "yes")}
              onClick={() =>
                setPreopForm((f) => ({ ...f, bpControlled: "yes" }))
              }
            >
              Controlled
            </div>
            <div
              style={baseStyles.pill(preopForm.bpControlled === "no")}
              onClick={() =>
                setPreopForm((f) => ({ ...f, bpControlled: "no" }))
              }
            >
              Not controlled / unclear
            </div>
          </div>
        </div>

        <div style={{ marginBottom: "12px" }}>
          <div style={baseStyles.label}>Diabetes control</div>
          <div style={baseStyles.pillRow}>
            <div
              style={baseStyles.pill(preopForm.diabetesControlled === "yes")}
              onClick={() =>
                setPreopForm((f) => ({ ...f, diabetesControlled: "yes" }))
              }
            >
              Well controlled
            </div>
            <div
              style={baseStyles.pill(preopForm.diabetesControlled === "no")}
              onClick={() =>
                setPreopForm((f) => ({ ...f, diabetesControlled: "no" }))
              }
            >
              Not controlled / unclear
            </div>
          </div>
        </div>

        {isHernia && (
          <>
            <div style={baseStyles.sectionTitle}>Hernia recurrence follow-up</div>
            <p style={baseStyles.smallText}>
              For this hernia case, the system attaches a long-term recurrence
              surveillance plan:
            </p>
            <ul style={{ paddingLeft: "18px", marginTop: "4px" }}>
              <li style={baseStyles.listItem}>
                Standard early post-op visits (wound, pain, function).
              </li>
              <li style={baseStyles.listItem}>
                Recurrence-focused checks every 6 months.
              </li>
            </ul>
          </>
        )}

        <p style={{ ...baseStyles.smallText, marginTop: "8px" }}>
          This view is deliberately lightweight: a quick, structured summary
          that then flows into the post-op census and detail view for the
          same patient.
        </p>
      </div>
    );
  }

  function renderProvider() {
    return (
      <>
        <div style={{ marginBottom: "8px" }}>
          <span
            style={baseStyles.link}
            onClick={() => {
              setRole(null);
            }}
          >
            ⟵ Switch role
          </span>
        </div>
        {renderPhaseToggle()}
        {phase === "postop" && (
          <>
            {renderProviderTabs()}
            {providerScreen === "dashboard" && renderProviderDashboard()}
            {providerScreen === "detail" && renderProviderDetail()}
            {providerScreen === "config" && renderProviderConfig()}
          </>
        )}
        {phase === "preop" && renderProviderPreop()}
      </>
    );
  }

  // ---------- ROOT ----------

  return (
    <div style={baseStyles.app}>
      {role === null && renderRoleSelection()}
      {role === "patient" && renderPatient()}
      {role === "provider" && renderProvider()}
    </div>
  );
}

export default App;
