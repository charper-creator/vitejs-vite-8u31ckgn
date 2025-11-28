import React, { useState, useEffect } from "react";

// -----------------------------------------------------------
// GLOBAL API HELPER
// -----------------------------------------------------------
const API_BASE =
  import.meta.env.VITE_API_BASE || "http://localhost:4000/api";

async function apiRequest(path, method = "POST", body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed (${res.status})`);
  }
  return res.json();
}

// -----------------------------------------------------------
// BASE STYLES  — White background, no white text
// -----------------------------------------------------------
const baseStyles = {
  app: {
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
    padding: "16px",
    maxWidth: "600px",
    margin: "0 auto",
    backgroundColor: "#ffffff",
    color: "#111827",
    minHeight: "100vh",
  },
  card: {
    backgroundColor: "#f9fafb",
    borderRadius: "12px",
    padding: "16px",
    marginBottom: "16px",
    border: "1px solid #e5e7eb",
  },
  title: {
    fontSize: "20px",
    fontWeight: 600,
    marginBottom: "8px",
    color: "#111827",
  },
  subtitle: {
    fontSize: "14px",
    color: "#374151",
    marginBottom: "8px",
  },
  smallText: {
    fontSize: "14px",
    color: "#4b5563",
  },
  label: {
    display: "block",
    fontSize: "14px",
    fontWeight: 500,
    marginTop: "8px",
    color: "#111827",
  },
  input: {
    width: "100%",
    padding: "8px",
    fontSize: "14px",
    borderRadius: "8px",
    border: "1px solid #d1d5db",
    backgroundColor: "#ffffff",
    color: "#111827",
    marginTop: "4px",
  },
  textarea: {
    width: "100%",
    minHeight: "60px",
    padding: "8px",
    fontSize: "14px",
    borderRadius: "8px",
    border: "1px solid #d1d5db",
    backgroundColor: "#ffffff",
    color: "#111827",
    marginTop: "4px",
    resize: "vertical",
  },
  button: {
    padding: "10px 16px",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    borderRadius: "8px",
    border: "none",
    cursor: "pointer",
    fontSize: "15px",
    marginTop: "12px",
  },
  secondaryButton: {
    padding: "10px 16px",
    backgroundColor: "#e5e7eb",
    color: "#111827",
    borderRadius: "8px",
    border: "none",
    cursor: "pointer",
    fontSize: "15px",
    marginTop: "12px",
  },
  chatMessageUser: {
    alignSelf: "flex-end",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    padding: "8px 10px",
    borderRadius: "12px",
    maxWidth: "80%",
    fontSize: "14px",
    marginBottom: "6px",
  },
  chatMessageAssistant: {
    alignSelf: "flex-start",
    backgroundColor: "#e5e7eb",
    color: "#111827",
    padding: "8px 10px",
    borderRadius: "12px",
    maxWidth: "80%",
    fontSize: "14px",
    marginBottom: "6px",
  },
};

// -----------------------------------------------------------
// MAIN APP
// -----------------------------------------------------------
export default function App() {
  const [role, setRole] = useState(null); // "provider" | "patient"
  const [pendingToken, setPendingToken] = useState(null);
  const [patientSession, setPatientSession] = useState(null);

  // DOB Login Gate
  const [dobInput, setDobInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Provider Add-Patient form
  const [newPatient, setNewPatient] = useState({
    name: "",
    phone: "",
    dob: "",
    cptCode: "",
    surgeryDate: "",
  });
  const [providerStatus, setProviderStatus] = useState("");

  // Patient AI Recovery Coach chat
  const [coachMessages, setCoachMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi, I’m your recovery coach. How are you feeling today after surgery?",
    },
  ]);
  const [coachInput, setCoachInput] = useState("");
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState("");

  // -----------------------------------------------------------
  // Parse token from SMS magic link
  // -----------------------------------------------------------
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    if (token) {
      setPendingToken(token);
      setRole("patient");
    }
  }, []);

  // -----------------------------------------------------------
  // Patient Login Handler (DOB verification)
// -----------------------------------------------------------
async function handleCreatePatient(e) {
  e.preventDefault();
  setProviderStatus("");

  try {
    const data = await apiRequest("/patients", "POST", newPatient);
    setProviderStatus(
      `Created patient ${data.patient.name} and sent pre-op SMS.`
    );
    setNewPatient({
      name: "",
      phone: "",
      dob: "",
      cptCode: "",
      surgeryDate: "",
    });
  } catch (err) {
    console.error("Create patient error:", err);
    setProviderStatus(`Error creating patient: ${err.message}`);
  }
}

  // -----------------------------------------------------------
  // Patient: send a message to AI Recovery Coach
  // -----------------------------------------------------------
  async function handleSendCoachMessage(e) {
    if (e) e.preventDefault();
    setCoachError("");

    const text = coachInput.trim();
    if (!text) return;

    const newUserMessage = { role: "user", content: text };
    const updatedMessages = [...coachMessages, newUserMessage];
    setCoachMessages(updatedMessages);
    setCoachInput("");
    setCoachLoading(true);

    try {
      const context = {
        patientId: patientSession?.patientId || null,
        name: patientSession?.name || null,
      };

      const data = await apiRequest("/recovery-coach", "POST", {
        messages: updatedMessages,
        context,
      });

      const reply = data.reply || "I’m having trouble responding right now.";
      const assistantMessage = { role: "assistant", content: reply };

      setCoachMessages((msgs) => [...msgs, assistantMessage]);
    } catch (err) {
      console.error(err);
      setCoachError(
        "The recovery coach is not available right now. Try again later."
      );
    } finally {
      setCoachLoading(false);
    }
  }

  // -----------------------------------------------------------
  // SCREENS
  // -----------------------------------------------------------

  function renderRoleSelect() {
    return (
      <div style={baseStyles.card}>
        <h1 style={baseStyles.title}>Surgery Recovery MVP</h1>
        <p style={baseStyles.subtitle}>Choose your role.</p>
        <button style={baseStyles.button} onClick={() => setRole("provider")}>
          Provider
        </button>
        <button style={baseStyles.button} onClick={() => setRole("patient")}>
          Patient
        </button>
      </div>
    );
  }

  // PATIENT LOGIN SCREEN (DOB Gate)
  function renderPatientLogin() {
    return (
      <div style={baseStyles.card}>
        <h2 style={baseStyles.title}>Secure Login</h2>
        <p style={baseStyles.smallText}>
          Enter your date of birth to access your recovery app.
        </p>

        <form onSubmit={handlePatientLogin}>
          <label style={baseStyles.label}>
            Date of Birth (YYYY-MM-DD)
            <input
              style={baseStyles.input}
              value={dobInput}
              onChange={(e) => setDobInput(e.target.value)}
            />
          </label>

          {authError && (
            <p style={{ ...baseStyles.smallText, color: "red", marginTop: "8px" }}>
              {authError}
            </p>
          )}

          <button style={baseStyles.button} disabled={authLoading}>
            {authLoading ? "Checking..." : "Continue"}
          </button>
        </form>
      </div>
    );
  }

  // PATIENT HOME (after DOB login) + AI Chat
  function renderPatientHome() {
    return (
      <>
        <div style={baseStyles.card}>
          <h1 style={baseStyles.title}>Welcome, {patientSession.name}</h1>
          <p style={baseStyles.smallText}>
            You&apos;ll receive daily text reminders to check in on your
            recovery after surgery. You can also use the assistant below to ask
            questions about your symptoms and recovery.
          </p>
        </div>

        <div style={baseStyles.card}>
          <h2 style={baseStyles.title}>AI Recovery Coach</h2>
          <p style={baseStyles.smallText}>
            This coach can help you describe symptoms, understand what might be
            expected, and flag warning signs. It does not replace your surgeon
            or emergency care.
          </p>

          <div
            style={{
              border: "1px solid #e5e7eb",
              borderRadius: "10px",
              padding: "8px",
              marginTop: "10px",
              maxHeight: "260px",
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: "4px",
              backgroundColor: "#ffffff",
            }}
          >
            {coachMessages.map((m, idx) => (
              <div
                key={idx}
                style={
                  m.role === "user"
                    ? baseStyles.chatMessageUser
                    : baseStyles.chatMessageAssistant
                }
              >
                {m.content}
              </div>
            ))}
          </div>

          {coachError && (
            <p style={{ ...baseStyles.smallText, color: "red", marginTop: "8px" }}>
              {coachError}
            </p>
          )}

          <form onSubmit={handleSendCoachMessage} style={{ marginTop: "8px" }}>
            <label style={baseStyles.label}>
              Ask a question or describe how you&apos;re feeling
              <textarea
                style={baseStyles.textarea}
                value={coachInput}
                onChange={(e) => setCoachInput(e.target.value)}
                placeholder="Example: I'm on day 3 after surgery and my pain is 7/10 in the right side..."
              />
            </label>
            <button style={baseStyles.button} disabled={coachLoading}>
              {coachLoading ? "Thinking..." : "Send to coach"}
            </button>
          </form>
        </div>
      </>
    );
  }

  // PROVIDER: ADD PATIENT FORM
  function renderProviderHome() {
    return (
      <div style={baseStyles.card}>
        <h2 style={baseStyles.title}>Add New Surgical Patient</h2>
        <p style={baseStyles.smallText}>
          This will immediately send pre-op optimization guidance by SMS and
          schedule post-op daily check-in texts.
        </p>

        <form onSubmit={handleCreatePatient}>
          <label style={baseStyles.label}>
            Patient Name
            <input
              style={baseStyles.input}
              value={newPatient.name}
              onChange={(e) =>
                setNewPatient((f) => ({ ...f, name: e.target.value }))
              }
            />
          </label>

          <label style={baseStyles.label}>
            Patient Phone (+15555555555)
            <input
              style={baseStyles.input}
              value={newPatient.phone}
              onChange={(e) =>
                setNewPatient((f) => ({ ...f, phone: e.target.value }))
              }
            />
          </label>

          <label style={baseStyles.label}>
            DOB (optional)
            <input
              style={baseStyles.input}
              value={newPatient.dob}
              onChange={(e) =>
                setNewPatient((f) => ({ ...f, dob: e.target.value }))
              }
            />
          </label>

          <label style={baseStyles.label}>
            CPT Code
            <input
              style={baseStyles.input}
              value={newPatient.cptCode}
              onChange={(e) =>
                setNewPatient((f) => ({ ...f, cptCode: e.target.value }))
              }
            />
          </label>

          <label style={baseStyles.label}>
            Surgery Date (YYYY-MM-DD)
            <input
              style={baseStyles.input}
              value={newPatient.surgeryDate}
              onChange={(e) =>
                setNewPatient((f) => ({ ...f, surgeryDate: e.target.value }))
              }
            />
          </label>

          <button style={baseStyles.button}>Create Patient & Send SMS</button>

          {providerStatus && (
            <p style={{ ...baseStyles.smallText, marginTop: "12px" }}>
              {providerStatus}
            </p>
          )}
        </form>
      </div>
    );
  }

  // -----------------------------------------------------------
  // ROUTER
  // -----------------------------------------------------------
  return (
    <div style={baseStyles.app}>
      {/* If coming from SMS link and not authenticated */}
      {role === "patient" && pendingToken && !patientSession && renderPatientLogin()}

      {/* Authenticated patient */}
      {role === "patient" && patientSession && renderPatientHome()}

      {/* Provider */}
      {role === "provider" && renderProviderHome()}

      {/* Landing role selector */}
      {role === null && renderRoleSelect()}
    </div>
  );
}
