import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import Database from 'better-sqlite3';

const db = new Database('media.db');
db.exec(`
  CREATE TABLE IF NOT EXISTS media (
    id TEXT PRIMARY KEY,
    mime_type TEXT,
    data BLOB
  )
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Accept larger payloads for video/image uploads
  app.use(express.json({ limit: "50mb" }));

  // Media storage endpoint
  app.post("/api/media", (req, res) => {
    try {
      const { base64 } = req.body;
      if (!base64) return res.status(400).json({ error: "Missing base64" });

      const match = base64.match(/^data:([^;]+);base64,(.*)$/);
      if (!match) return res.status(400).json({ error: "Invalid base64 format" });

      const mimeType = match[1];
      const buffer = Buffer.from(match[2], 'base64');
      const id = Math.random().toString(36).substring(2, 15);

      const stmt = db.prepare('INSERT INTO media (id, mime_type, data) VALUES (?, ?, ?)');
      stmt.run(id, mimeType, buffer);

      // Return URL, we can build it using req.get('host') or origin if provided
      const origin = req.headers['x-origin'] || req.headers.origin || `http://${req.get('host')}`;
      res.json({ url: `${origin}/api/media/${id}` });
    } catch (err: any) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  });

  // Media retrieval endpoint (for Magnific API to download)
  app.get("/api/media/:id", (req, res) => {
    try {
      const stmt = db.prepare('SELECT mime_type, data FROM media WHERE id = ?');
      const row = stmt.get(req.params.id) as { mime_type: string, data: Buffer } | undefined;
      
      if (!row) return res.status(404).send('Not found');

      res.setHeader('Content-Type', row.mime_type);
      res.send(row.data);
    } catch (err: any) {
      console.error(err);
      res.status(500).send(err.message);
    }
  });

  // Proxy for Magnific API to avoid CORS issues
  app.post("/api/magnific/motion-control", async (req, res) => {
    try {
      const response = await fetch("https://api.magnific.com/v1/ai/video/kling-v2-6-motion-control-std", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-magnific-api-key": req.headers["x-magnific-api-key"] as string,
        },
        body: JSON.stringify(req.body),
      });
      
      const data = await response.json().catch(() => ({}));
      res.status(response.status).json(data);
    } catch (error: any) {
      console.error("Proxy error:", error);
      res.status(500).json({ message: error.message });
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
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
