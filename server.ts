import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import db from "./server_db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON Body parser with high limit for batch/image payloads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // ==================== AUTH API ====================

  // Login
  app.post("/api/auth/login", (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
      }

      const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as any;
      if (!user || user.password !== password) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      const settings = db.prepare("SELECT * FROM user_settings WHERE user_id = ?").get(user.id);
      const { password: _, ...userSafe } = user;

      res.json({
        user: userSafe,
        settings: settings || {}
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Register
  app.post("/api/auth/register", (req, res) => {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({ error: "Name, email and password are required" });
      }

      const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
      if (existing) {
        return res.status(400).json({ error: "An account with this email already exists" });
      }

      const newId = "usr_" + Math.random().toString(36).substring(2, 10);
      const avatarUrl = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`;

      db.prepare(`
        INSERT INTO users (id, name, email, password, avatar, plan)
        VALUES (?, ?, ?, ?, ?, 'WordPress Member')
      `).run(newId, name, email, password, avatarUrl);

      db.prepare(`
        INSERT INTO user_settings (user_id, default_cloud, auto_clear, notify_on_complete, image_quality, wp_api_key)
        VALUES (?, 'local', 0, 1, 'high', ?)
      `).run(newId, "wp_th_live_" + Math.random().toString(36).substring(2, 14));

      const userSafe = { id: newId, name, email, avatar: avatarUrl, plan: "WordPress Member" };
      const settings = { default_cloud: "local", auto_clear: 0, notify_on_complete: 1, image_quality: "high" };

      res.json({ user: userSafe, settings });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Get current user profile & settings
  app.get("/api/auth/me", (req, res) => {
    try {
      const userId = (req.query.userId as string) || "user_demo_101";
      const user = db.prepare("SELECT id, name, email, avatar, plan, created_at FROM users WHERE id = ?").get(userId) as any;
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const settings = db.prepare("SELECT * FROM user_settings WHERE user_id = ?").get(userId);
      res.json({ user, settings });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Update profile
  app.put("/api/user/profile", (req, res) => {
    try {
      const { userId, name, avatar, default_cloud, auto_clear, notify_on_complete, image_quality } = req.body;
      const targetId = userId || "user_demo_101";

      if (name) {
        db.prepare("UPDATE users SET name = ?, avatar = COALESCE(?, avatar) WHERE id = ?").run(name, avatar || null, targetId);
      }

      db.prepare(`
        UPDATE user_settings 
        SET default_cloud = COALESCE(?, default_cloud),
            auto_clear = COALESCE(?, auto_clear),
            notify_on_complete = COALESCE(?, notify_on_complete),
            image_quality = COALESCE(?, image_quality)
        WHERE user_id = ?
      `).run(default_cloud, auto_clear, notify_on_complete, image_quality, targetId);

      const updatedUser = db.prepare("SELECT id, name, email, avatar, plan, created_at FROM users WHERE id = ?").get(targetId);
      const updatedSettings = db.prepare("SELECT * FROM user_settings WHERE user_id = ?").get(targetId);

      res.json({ user: updatedUser, settings: updatedSettings });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==================== ACTIVITY LOG API ====================

  app.get("/api/user/activities", (req, res) => {
    try {
      const userId = (req.query.userId as string) || "user_demo_101";
      const activities = db.prepare(`
        SELECT * FROM activities 
        WHERE user_id = ? 
        ORDER BY timestamp DESC 
        LIMIT 50
      `).all(userId);
      res.json({ activities });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/user/activities", (req, res) => {
    try {
      const { 
        userId = "user_demo_101", 
        toolId, 
        toolName, 
        category = "Utility", 
        filesCount = 1, 
        fileNames = "", 
        status = "Completed", 
        storageDestination = "Local Download", 
        details = "" 
      } = req.body;

      const actId = "act_" + Math.random().toString(36).substring(2, 10);
      db.prepare(`
        INSERT INTO activities (id, user_id, tool_id, tool_name, category, files_count, file_names, status, storage_destination, details, timestamp)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
      `).run(actId, userId, toolId, toolName, category, filesCount, fileNames, status, storageDestination, details);

      res.json({ success: true, activityId: actId });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/user/activities", (req, res) => {
    try {
      const userId = (req.query.userId as string) || "user_demo_101";
      db.prepare("DELETE FROM activities WHERE user_id = ?").run(userId);
      res.json({ success: true, message: "Activity history cleared" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==================== CLOUD STORAGE API ====================

  // Get connected cloud accounts
  app.get("/api/cloud/accounts", (req, res) => {
    try {
      const userId = (req.query.userId as string) || "user_demo_101";
      const accounts = db.prepare("SELECT * FROM cloud_accounts WHERE user_id = ?").all(userId);
      res.json({ accounts });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Connect cloud account (Google Drive, Dropbox, OneDrive)
  app.post("/api/cloud/connect", (req, res) => {
    try {
      const { userId = "user_demo_101", provider, accountEmail, accountName } = req.body;
      if (!provider) {
        return res.status(400).json({ error: "Cloud provider is required" });
      }

      const existing = db.prepare("SELECT id FROM cloud_accounts WHERE user_id = ? AND provider = ?").get(userId, provider) as any;
      const accountId = existing ? existing.id : "ca_" + Math.random().toString(36).substring(2, 10);

      const providerEmail = accountEmail || (
        provider === 'google_drive' ? 'drive.user@gmail.com' :
        provider === 'dropbox' ? 'dropbox.user@company.com' : 'onedrive.user@outlook.com'
      );

      const providerTitle = accountName || (
        provider === 'google_drive' ? 'Google Drive Cloud' :
        provider === 'dropbox' ? 'Dropbox Sync' : 'Microsoft OneDrive'
      );

      if (existing) {
        db.prepare(`
          UPDATE cloud_accounts 
          SET is_connected = 1, account_email = ?, account_name = ?, connected_at = datetime('now')
          WHERE id = ?
        `).run(providerEmail, providerTitle, accountId);
      } else {
        db.prepare(`
          INSERT INTO cloud_accounts (id, user_id, provider, account_email, account_name, quota_used_gb, quota_total_gb, is_connected)
          VALUES (?, ?, ?, ?, ?, 4.5, 15.0, 1)
        `).run(accountId, userId, provider, providerEmail, providerTitle);
      }

      // Add sample files for this newly connected cloud if none exist
      const existingFiles = db.prepare("SELECT COUNT(*) as count FROM cloud_files WHERE user_id = ? AND provider = ?").get(userId, provider) as any;
      if (existingFiles.count === 0) {
        const insertF = db.prepare(`
          INSERT INTO cloud_files (id, user_id, provider, name, size_bytes, mime_type, folder, file_data)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);
        if (provider === 'google_drive') {
          insertF.run("cf_gd_demo1", userId, provider, "WordPress-Hero-Banner.png", 420000, "image/png", "WP Assets", "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format&fit=crop&q=80");
          insertF.run("cf_gd_demo2", userId, provider, "Client-Contract-2026.pdf", 650000, "application/pdf", "Client Documents", "");
        } else if (provider === 'dropbox') {
          insertF.run("cf_db_demo1", userId, provider, "Product-Catalog-Spring.pdf", 920000, "application/pdf", "Marketing", "");
          insertF.run("cf_db_demo2", userId, provider, "Summer-Collection-Batch.jpg", 310000, "image/jpeg", "Photos", "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80");
        } else {
          insertF.run("cf_od_demo1", userId, provider, "Website-Config-Backup.json", 18500, "application/json", "Backups", '{"site": "live", "db_version": 2}');
          insertF.run("cf_od_demo2", userId, provider, "Site-Logo-Vector.png", 125000, "image/png", "Branding", "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80");
        }
      }

      const allAccounts = db.prepare("SELECT * FROM cloud_accounts WHERE user_id = ?").all(userId);
      res.json({ success: true, accounts: allAccounts });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Disconnect cloud account
  app.post("/api/cloud/disconnect", (req, res) => {
    try {
      const { userId = "user_demo_101", provider } = req.body;
      db.prepare("UPDATE cloud_accounts SET is_connected = 0 WHERE user_id = ? AND provider = ?").run(userId, provider);
      const allAccounts = db.prepare("SELECT * FROM cloud_accounts WHERE user_id = ?").all(userId);
      res.json({ success: true, accounts: allAccounts });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Browse files from a connected cloud service
  app.get("/api/cloud/files", (req, res) => {
    try {
      const userId = (req.query.userId as string) || "user_demo_101";
      const provider = req.query.provider as string;
      const typeFilter = req.query.type as string; // 'image', 'pdf', 'text', 'all'

      let query = "SELECT * FROM cloud_files WHERE user_id = ?";
      const params: any[] = [userId];

      if (provider) {
        query += " AND provider = ?";
        params.push(provider);
      }

      if (typeFilter && typeFilter !== 'all') {
        if (typeFilter === 'image') {
          query += " AND mime_type LIKE 'image/%'";
        } else if (typeFilter === 'pdf') {
          query += " AND mime_type = 'application/pdf'";
        }
      }

      query += " ORDER BY modified_at DESC";
      const files = db.prepare(query).all(...params);

      res.json({ files });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Save/Upload processed file or batch to Cloud Storage
  app.post("/api/cloud/upload", (req, res) => {
    try {
      const { 
        userId = "user_demo_101", 
        provider = "google_drive", 
        fileName, 
        fileData, 
        mimeType = "application/octet-stream", 
        sizeBytes = 1024,
        folder = "WP ToolHub Exports" 
      } = req.body;

      if (!fileName) {
        return res.status(400).json({ error: "File name is required" });
      }

      const fileId = "cf_up_" + Math.random().toString(36).substring(2, 10);
      db.prepare(`
        INSERT INTO cloud_files (id, user_id, provider, name, size_bytes, mime_type, folder, file_data, modified_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
      `).run(fileId, userId, provider, fileName, sizeBytes, mimeType, folder, fileData ? fileData.substring(0, 1000000) : "");

      // Also log to activities
      const actId = "act_" + Math.random().toString(36).substring(2, 10);
      const providerName = provider === 'google_drive' ? 'Google Drive' : provider === 'dropbox' ? 'Dropbox' : 'OneDrive';
      db.prepare(`
        INSERT INTO activities (id, user_id, tool_id, tool_name, category, files_count, file_names, status, storage_destination, details, timestamp)
        VALUES (?, ?, 'cloud-export', 'Cloud Export', 'Cloud', 1, ?, 'Saved', ?, ?, datetime('now'))
      `).run(actId, userId, fileName, providerName, `Uploaded ${fileName} to folder '${folder}'`);

      res.json({ 
        success: true, 
        fileId, 
        provider, 
        cloudUrl: `https://${provider}.com/wptoolhub/${encodeURIComponent(fileName)}`,
        message: `Successfully uploaded ${fileName} to your ${providerName}!` 
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", version: "2.1.0" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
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
