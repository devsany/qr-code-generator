import { useState, useRef, useEffect, useCallback } from "react";

// Install dependency: npm install qrcode
// import QRCode from "qrcode";

const PRESETS = [
  { label: "🔗 URL", value: "https://" },
  { label: "✉️ Email", value: "mailto:" },
  { label: "📞 Phone", value: "tel:+" },
  {
    label: "👤 vCard",
    value:
      "BEGIN:VCARD\nVERSION:3.0\nFN:Your Name\nTEL:+1234567890\nEMAIL:you@example.com\nEND:VCARD",
  },
];

const SIZES = [128, 192, 256, 320, 384, 512];

export default function QRCodeGenerator() {
  const [input, setInput] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState(null);
  const [size, setSize] = useState(256);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const canvasRef = useRef(null);

  // Dynamically load qrcode library
  const generateQR = useCallback(async (text, qrSize) => {
    if (!text.trim()) return;
    setLoading(true);
    setError("");
    try {
      // Using dynamic import — works if qrcode is installed
      const QRCode = (await import("qrcode")).default;
      const dataUrl = await QRCode.toDataURL(text, {
        width: qrSize,
        margin: 2,
        color: { dark: "#000000", light: "#ffffff" },
        errorCorrectionLevel: "H",
      });
      setQrDataUrl(dataUrl);
    } catch (err) {
      setError(
        "Failed to generate QR code. Make sure 'qrcode' is installed: npm install qrcode",
      );
      setQrDataUrl(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleGenerate = () => {
    if (!input.trim()) {
      setError("Please enter a URL or text.");
      return;
    }
    generateQR(input.trim(), size);
  };

  const handleSizeChange = (newSize) => {
    setSize(newSize);
    if (qrDataUrl && input.trim()) {
      generateQR(input.trim(), newSize);
    }
  };

  const handlePreset = (value) => {
    setInput(value);
    setError("");
  };

  const downloadPNG = () => {
    if (!qrDataUrl) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = "qrcode.png";
    a.click();
  };

  const copyImage = async () => {
    if (!qrDataUrl) return;
    try {
      const res = await fetch(qrDataUrl);
      const blob = await res.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Copy not supported in this browser. Use Download instead.");
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.iconBox}>
            <span style={{ fontSize: 28 }}>⬛</span>
          </div>
          <h1 style={styles.title}>QR Code Generator</h1>
          <p style={styles.subtitle}>
            Paste any URL or text to generate a scannable QR code
          </p>
        </div>

        {/* Input Row */}
        <div style={styles.inputRow}>
          <input
            type="text"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setError("");
            }}
            onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
            placeholder="https://example.com"
            style={styles.input}
          />
          <button onClick={handleGenerate} style={styles.genBtn}>
            Generate →
          </button>
        </div>

        {/* Presets */}
        <div style={styles.presets}>
          {PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => handlePreset(p.value)}
              style={styles.presetBtn}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Error */}
        {error && <p style={styles.error}>{error}</p>}

        {/* QR Output */}
        {(loading || qrDataUrl) && (
          <div style={styles.qrSection}>
            <div style={styles.qrBox}>
              {loading ? (
                <div style={styles.loadingBox}>
                  <span style={styles.spinner}>⏳</span>
                  <p style={{ color: "#888", fontSize: 14, margin: 0 }}>
                    Generating...
                  </p>
                </div>
              ) : (
                <>
                  <img
                    src={qrDataUrl}
                    alt="Generated QR Code"
                    style={{
                      display: "block",
                      margin: "0 auto",
                      borderRadius: 8,
                    }}
                    width={size}
                    height={size}
                  />
                  <p style={styles.qrLabel}>
                    {input.length > 60 ? input.slice(0, 57) + "..." : input}
                  </p>
                </>
              )}
            </div>

            {/* Actions */}
            <div style={styles.actionRow}>
              <button
                onClick={downloadPNG}
                style={styles.actionBtn}
                disabled={!qrDataUrl}
              >
                ⬇ Download PNG
              </button>
              <button
                onClick={copyImage}
                style={styles.actionBtn}
                disabled={!qrDataUrl}
              >
                {copied ? "✅ Copied!" : "📋 Copy Image"}
              </button>
            </div>

            {/* Size Selector */}
            <div style={styles.sizeSection}>
              <p style={styles.sizeLabel}>Size</p>
              <div style={styles.sizeRow}>
                <input
                  type="range"
                  min={0}
                  max={SIZES.length - 1}
                  step={1}
                  value={SIZES.indexOf(size)}
                  onChange={(e) =>
                    handleSizeChange(SIZES[parseInt(e.target.value)])
                  }
                  style={{ flex: 1, accentColor: "#111" }}
                />
                <span style={styles.sizeVal}>{size}px</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f5f5f5",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "2rem",
    fontFamily: "system-ui, sans-serif",
  },
  card: {
    background: "#ffffff",
    borderRadius: 16,
    padding: "2.5rem",
    maxWidth: 500,
    width: "100%",
    boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
  },
  header: {
    textAlign: "center",
    marginBottom: "2rem",
  },
  iconBox: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: 56,
    height: 56,
    borderRadius: 14,
    border: "1.5px solid #eee",
    marginBottom: 12,
  },
  title: {
    fontSize: "1.5rem",
    fontWeight: 600,
    color: "#111",
    margin: "0 0 6px",
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    margin: 0,
  },
  inputRow: {
    display: "flex",
    gap: 8,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    padding: "10px 14px",
    fontSize: 14,
    border: "1.5px solid #ddd",
    borderRadius: 10,
    outline: "none",
    color: "#111",
    background: "#fff",
  },
  genBtn: {
    padding: "10px 20px",
    fontSize: 14,
    border: "1.5px solid #111",
    borderRadius: 10,
    background: "#111",
    color: "#fff",
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  presets: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
    marginBottom: "1.5rem",
  },
  presetBtn: {
    fontSize: 12,
    padding: "5px 14px",
    border: "1.5px solid #ddd",
    borderRadius: 20,
    background: "#fff",
    color: "#555",
    cursor: "pointer",
  },
  error: {
    fontSize: 13,
    color: "#c0392b",
    marginBottom: 12,
    margin: "0 0 12px",
  },
  qrSection: {
    marginTop: "0.5rem",
  },
  qrBox: {
    border: "1.5px solid #eee",
    borderRadius: 14,
    padding: "2rem",
    textAlign: "center",
    background: "#fafafa",
    marginBottom: 12,
    minHeight: 120,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 10,
  },
  spinner: {
    fontSize: 28,
    animation: "spin 1s linear infinite",
  },
  qrLabel: {
    fontSize: 12,
    color: "#888",
    marginTop: 14,
    wordBreak: "break-all",
    maxWidth: 300,
    margin: "14px auto 0",
  },
  actionRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 8,
    marginBottom: 16,
  },
  actionBtn: {
    padding: "10px",
    fontSize: 13,
    border: "1.5px solid #ddd",
    borderRadius: 10,
    background: "#fff",
    cursor: "pointer",
    color: "#111",
  },
  sizeSection: {
    marginTop: 4,
  },
  sizeLabel: {
    fontSize: 12,
    color: "#888",
    marginBottom: 8,
  },
  sizeRow: {
    display: "flex",
    alignItems: "center",
    gap: 12,
  },
  sizeVal: {
    fontSize: 13,
    color: "#555",
    minWidth: 48,
  },
};
