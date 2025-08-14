import crypto from "crypto";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method Not Allowed" });
  try {
    const { question = "", entropy_hint = "" } = req.body || {};
    const text = String(question || "").normalize("NFKC").trim();
    if (!text) return res.status(400).json({ error: "question required" });

    const hash = crypto.createHash("sha256").update(text + "|" + (entropy_hint || "")).digest();
    const u64 = (buf, off) => {
      let v = 0n;
      for (let i = 0; i < 8; i++) v = (v << 8n) + BigInt(buf[off + i]);
      return v;
    };
    const hexagram = Number((u64(hash, 0) % 64n) + 1n); // 1..64
    const line = Number((u64(hash, 8) % 6n) + 1n);       // 1..6

    res.status(200).json({ hexagram, line, method: "hash-v1", seed_preview: hash.toString("hex").slice(0, 16) });
  } catch (e) {
    res.status(500).json({ error: "internal_error", detail: String(e?.message || e) });
  }
}
