/**
 * Gemini API Proxy — Render.com (US Oregon)
 * Проксирует запросы к generativelanguage.googleapis.com
 * Таймаут до 5 минут (free tier)
 */

const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;

const GEMINI_API = "https://generativelanguage.googleapis.com";

// Увеличенный лимит body для больших промптов
app.use(express.json({ limit: "10mb" }));

// Health check
app.get("/health", (req, res) => {
    res.json({ status: "ok", proxy: "gemini-render", region: "us-oregon" });
});

app.get("/", (req, res) => {
    res.json({ status: "ok", proxy: "gemini-render" });
});

// Proxy endpoint: POST /proxy?target=/v1beta/models/...&key=API_KEY
app.post("/proxy", async (req, res) => {
    const target = req.query.target;
    const key = req.query.key;

    if (!target) {
        return res.status(400).json({ error: "Missing ?target= parameter" });
    }

    const targetUrl = `${GEMINI_API}${target}${key ? "?key=" + key : ""}`;

    try {
        const response = await fetch(targetUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(req.body),
        });

        const contentType = response.headers.get("content-type") || "application/json";
        const data = await response.text();

        res.set("Content-Type", contentType);
        res.status(response.status).send(data);
    } catch (err) {
        console.error("Proxy error:", err.message);
        res.status(502).json({ error: "Proxy error", message: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Gemini proxy listening on port ${PORT}`);
});
