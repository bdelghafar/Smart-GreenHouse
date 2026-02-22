import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("farm.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS controls (
    id TEXT PRIMARY KEY,
    status INTEGER DEFAULT 0,
    mode TEXT DEFAULT 'manual',
    value INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS gallery (
    id TEXT PRIMARY KEY,
    url TEXT,
    category TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  INSERT OR IGNORE INTO controls (id, status, mode, value) VALUES ('light', 0, 'auto', 0);
  INSERT OR IGNORE INTO controls (id, status, mode, value) VALUES ('pump', 0, 'auto', 0);
  INSERT OR IGNORE INTO controls (id, status, mode, value) VALUES ('fertilizer', 0, 'manual', 65);
  INSERT OR IGNORE INTO controls (id, status, mode, value) VALUES ('heating', 0, 'auto', 0);
  INSERT OR IGNORE INTO controls (id, status, mode, value) VALUES ('cooling', 0, 'auto', 0);

  INSERT OR IGNORE INTO gallery (id, url, category) VALUES ('1', 'https://picsum.photos/seed/farm1/800/800', 'Crops');
  INSERT OR IGNORE INTO gallery (id, url, category) VALUES ('2', 'https://picsum.photos/seed/farm2/800/800', 'Harvest');
  INSERT OR IGNORE INTO gallery (id, url, category) VALUES ('3', 'https://picsum.photos/seed/farm3/800/800', 'Equipment');
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // API Routes
  app.get("/api/dashboard", (req, res) => {
    // Mock real-time data
    res.json({
      stats: {
        temp: 24.5 + (Math.random() - 0.5),
        humidity: 65.0 + (Math.random() - 0.5),
        soilMoisture: 45.0 + (Math.random() - 0.5),
        lightIntensity: 850 + (Math.random() * 100),
        plantHealth: 85.0
      },
      nutrients: [
        { name: 'Nitrogen', value: 68, color: '#10b981' },
        { name: 'Phosphorus', value: 45, color: '#f59e0b' },
        { name: 'Potassium', value: 82, color: '#8b5cf6' }
      ],
      history: Array.from({ length: 24 }, (_, i) => ({
        time: `${i}:00`,
        temp: 20 + Math.random() * 10,
        humidity: 50 + Math.random() * 20
      }))
    });
  });

  app.get("/api/controls", (req, res) => {
    const controls = db.prepare("SELECT * FROM controls").all();
    res.json(controls);
  });

  app.post("/api/controls/:id", (req, res) => {
    const { id } = req.params;
    const { status, mode, value } = req.body;
    
    if (status !== undefined) {
      db.prepare("UPDATE controls SET status = ? WHERE id = ?").run(status ? 1 : 0, id);
    }
    if (mode !== undefined) {
      db.prepare("UPDATE controls SET mode = ? WHERE id = ?").run(mode, id);
    }
    if (value !== undefined) {
      db.prepare("UPDATE controls SET value = ? WHERE id = ?").run(value, id);
    }

    res.json({ success: true });
  });

  app.get("/api/gallery", (req, res) => {
    const images = db.prepare("SELECT * FROM gallery ORDER BY timestamp DESC").all();
    res.json(images);
  });

  app.post("/api/gallery", (req, res) => {
    const { url, category } = req.body;
    const id = Math.random().toString(36).substr(2, 9);
    db.prepare("INSERT INTO gallery (id, url, category) VALUES (?, ?, ?)").run(id, url, category);
    res.json({ success: true, id });
  });

  app.post("/api/analyze-strawberry", async (req, res) => {
    const { image } = req.body; // base64 image
    if (!image) return res.status(400).json({ error: "No image provided" });

    try {
      const { GoogleGenAI } = await import("@google/genai");
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "Gemini API key is not configured" });
      }
      
      const ai = new GoogleGenAI({ apiKey });
      
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: {
          parts: [
            { text: "Analyze this strawberry plant image for diseases. Identify any issues (like gray mold, leaf spot, or powdery mildew) and provide a confidence score and treatment recommendation. Return the result in JSON format with fields: 'diseaseName', 'confidence', 'description', 'recommendation'. If the plant is healthy, say so." },
            { inlineData: { mimeType: "image/jpeg", data: image.split(',')[1] || image } }
          ]
        },
        config: { responseMimeType: "application/json" }
      });

      let text = response.text || "{}";
      // Robust JSON extraction
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        text = jsonMatch[0];
      }

      try {
        const result = JSON.parse(text);
        res.json(result);
      } catch (parseError) {
        console.error("JSON Parse Error:", parseError, "Raw Text:", text);
        res.status(500).json({ error: "Failed to parse AI response", raw: text });
      }
    } catch (error) {
      console.error("Gemini Error:", error);
      res.status(500).json({ error: "Failed to analyze image" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
