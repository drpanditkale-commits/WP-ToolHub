import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, "wptoolhub.db");
const db = new Database(dbPath);

// Enable WAL mode for better concurrency
db.pragma("journal_mode = WAL");

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    avatar TEXT,
    plan TEXT DEFAULT 'WordPress Pro',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS user_settings (
    user_id TEXT PRIMARY KEY,
    default_cloud TEXT DEFAULT 'local',
    auto_clear INTEGER DEFAULT 0,
    notify_on_complete INTEGER DEFAULT 1,
    image_quality TEXT DEFAULT 'high',
    wp_api_key TEXT,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS activities (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    tool_id TEXT NOT NULL,
    tool_name TEXT NOT NULL,
    category TEXT NOT NULL,
    files_count INTEGER DEFAULT 1,
    file_names TEXT,
    status TEXT DEFAULT 'Completed',
    storage_destination TEXT DEFAULT 'Local Download',
    details TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS cloud_accounts (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    provider TEXT NOT NULL, -- 'google_drive' | 'dropbox' | 'onedrive'
    account_email TEXT NOT NULL,
    account_name TEXT NOT NULL,
    quota_used_gb REAL DEFAULT 4.2,
    quota_total_gb REAL DEFAULT 15.0,
    is_connected INTEGER DEFAULT 1,
    connected_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS cloud_files (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    provider TEXT NOT NULL,
    name TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    mime_type TEXT NOT NULL,
    folder TEXT DEFAULT 'Root',
    file_data TEXT, -- Base64 or sample URL
    modified_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

// Seed default demo user if not exists
const findDemo = db.prepare("SELECT * FROM users WHERE email = ?").get("demo@wptoolhub.com");
if (!findDemo) {
  const demoId = "user_demo_101";
  db.prepare(`
    INSERT INTO users (id, name, email, password, avatar, plan)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    demoId,
    "Sarah Jenkins",
    "demo@wptoolhub.com",
    "demo1234",
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    "WordPress VIP Member"
  );

  db.prepare(`
    INSERT INTO user_settings (user_id, default_cloud, auto_clear, notify_on_complete, image_quality, wp_api_key)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(demoId, "google_drive", 0, 1, "high", "wp_th_live_892348a7b9c1");

  // Seed default cloud accounts
  db.prepare(`
    INSERT INTO cloud_accounts (id, user_id, provider, account_email, account_name, quota_used_gb, quota_total_gb, is_connected)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run("ca_gd_1", demoId, "google_drive", "sarah.jenkins.drive@gmail.com", "Google Drive (Personal)", 6.4, 15.0, 1);

  db.prepare(`
    INSERT INTO cloud_accounts (id, user_id, provider, account_email, account_name, quota_used_gb, quota_total_gb, is_connected)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run("ca_db_1", demoId, "dropbox", "sjenkins@company.com", "Dropbox Business", 1.8, 5.0, 1);

  // Seed sample cloud files that user can immediately pick and process!
  const insertFile = db.prepare(`
    INSERT INTO cloud_files (id, user_id, provider, name, size_bytes, mime_type, folder, file_data)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertFile.run(
    "cf_1",
    demoId,
    "google_drive",
    "product-hero-banner.png",
    342000,
    "image/png",
    "WP Media Assets",
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80"
  );
  insertFile.run(
    "cf_2",
    demoId,
    "google_drive",
    "team-headshot-batch.jpg",
    512000,
    "image/jpeg",
    "WP Media Assets",
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop&q=80"
  );
  insertFile.run(
    "cf_3",
    demoId,
    "dropbox",
    "press-release-annual.pdf",
    184000,
    "application/pdf",
    "Documents",
    ""
  );
  insertFile.run(
    "cf_4",
    demoId,
    "onedrive",
    "client-site-schema.json",
    24000,
    "application/json",
    "Developer",
    '{"site": "WordPress Blog", "version": "6.6", "plugins": 14}'
  );

  // Seed past activity
  const insertAct = db.prepare(`
    INSERT INTO activities (id, user_id, tool_id, tool_name, category, files_count, file_names, status, storage_destination, details, timestamp)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertAct.run(
    "act_1",
    demoId,
    "img-resize",
    "Resize Image",
    "Image",
    4,
    "banner-1.png, banner-2.png, hero.jpg, header.webp",
    "Completed",
    "Google Drive",
    "Batch resized to 1920x1080 (Web standard)",
    new Date(Date.now() - 3600000 * 2).toISOString()
  );

  insertAct.run(
    "act_2",
    demoId,
    "img-compress",
    "Compress Image",
    "Image",
    6,
    "gallery-01.jpg, gallery-02.jpg, ... (+4)",
    "Completed",
    "Dropbox",
    "Compressed batch with 64% total file size reduction (12.4 MB -> 4.4 MB)",
    new Date(Date.now() - 3600000 * 8).toISOString()
  );

  insertAct.run(
    "act_3",
    demoId,
    "pdf-merge",
    "Merge PDF",
    "PDF",
    3,
    "chapter1.pdf, chapter2.pdf, appendix.pdf",
    "Completed",
    "Local Download",
    "Merged into complete publication document (36 pages)",
    new Date(Date.now() - 3600000 * 26).toISOString()
  );

  insertAct.run(
    "act_4",
    demoId,
    "bulk-convert",
    "Bulk Studio: Image Converter",
    "Image",
    8,
    "assets-pack-1 to 8 (.png)",
    "Completed",
    "Google Drive",
    "Converted 8 PNG assets into high efficiency WebP format",
    new Date(Date.now() - 3600000 * 48).toISOString()
  );
}

export default db;
