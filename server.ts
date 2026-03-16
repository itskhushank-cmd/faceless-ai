import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(express.json({ limit: '50mb' }));

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Placeholder for Instagram OAuth Callback
  app.get("/auth/callback", (req, res) => {
    const { code } = req.query;
    // In a real app, exchange code for token here
    res.send(`
      <html>
        <body style="background: #0A0A0A; color: white; font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh;">
          <div style="text-align: center;">
            <h1 style="color: #10b981;">Authentication Successful</h1>
            <p>You can close this window now.</p>
            <script>
              if (window.opener) {
                window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', code: '${code}' }, '*');
                setTimeout(() => window.close(), 2000);
              }
            </script>
          </div>
        </body>
      </html>
    `);
  });

  // Mock endpoint for video assembly (In a real app, use ffmpeg here)
  app.post("/api/assemble", async (req, res) => {
    const { imageUrl, audioUrl, script } = req.body;
    // This would typically use fluent-ffmpeg to stitch assets
    // For this demo, we return a success status
    setTimeout(() => {
      res.json({ 
        success: true, 
        videoUrl: "https://example.com/generated-reel.mp4",
        message: "Video assembled successfully (Mock)"
      });
    }, 2000);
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
