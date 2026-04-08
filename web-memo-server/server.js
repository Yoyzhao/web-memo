import express from 'express';
import cors from 'cors';
import initSqlJs from 'sql.js';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;
const DB_PATH = path.join(__dirname, 'data', 'web-memo.db');

if (!fs.existsSync(path.join(__dirname, 'data'))) {
  fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
}

let db;

const initDb = async () => {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS folders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS memos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      folder_id INTEGER,
      title TEXT NOT NULL,
      content TEXT,
      reminder_time DATETIME,
      is_completed BOOLEAN NOT NULL DEFAULT FALSE,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (folder_id) REFERENCES folders(id) ON DELETE SET NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      memo_id INTEGER NOT NULL,
      data TEXT NOT NULL,
      filename TEXT,
      mime_type TEXT NOT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (memo_id) REFERENCES memos(id) ON DELETE CASCADE
    )
  `);

  saveDb();
};

const saveDb = () => {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
};

app.use(cors());
app.use(express.json({ limit: '50mb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/folders', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM folders ORDER BY created_at DESC');
    const folders = [];
    while (stmt.step()) {
      folders.push(stmt.getAsObject());
    }
    stmt.free();
    res.json(folders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/folders', (req, res) => {
  try {
    const { name } = req.body;
    const now = new Date().toISOString();
    db.run('INSERT INTO folders (name, created_at, updated_at) VALUES (?, ?, ?)', [name, now, now]);
    const result = db.exec('SELECT last_insert_rowid() as id');
    const id = result[0].values[0][0];
    saveDb();
    res.json({ id, name, created_at: now, updated_at: now });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/folders/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;
    const now = new Date().toISOString();
    db.run('UPDATE folders SET name = ?, updated_at = ? WHERE id = ?', [name, now, id]);
    saveDb();
    res.json({ id: parseInt(id), name, updated_at: now });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/folders/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.run('DELETE FROM folders WHERE id = ?', [id]);
    saveDb();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const getMemosWithImages = (memos) => {
  const imagesStmt = db.prepare('SELECT * FROM images WHERE memo_id = ?');
  return memos.map(memo => {
    imagesStmt.bind([memo.id]);
    const images = [];
    while (imagesStmt.step()) {
      images.push(imagesStmt.getAsObject());
    }
    imagesStmt.free();
    return { ...memo, images };
  });
};

app.get('/api/memos', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM memos ORDER BY created_at DESC');
    const memos = [];
    while (stmt.step()) {
      memos.push(stmt.getAsObject());
    }
    stmt.free();
    res.json(getMemosWithImages(memos));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/memos/folder/:folderId', (req, res) => {
  try {
    const { folderId } = req.params;
    let stmt;
    if (folderId === 'null') {
      stmt = db.prepare('SELECT * FROM memos WHERE folder_id IS NULL ORDER BY created_at DESC');
    } else {
      stmt = db.prepare('SELECT * FROM memos WHERE folder_id = ? ORDER BY created_at DESC');
      stmt.bind([parseInt(folderId)]);
    }
    const memos = [];
    while (stmt.step()) {
      memos.push(stmt.getAsObject());
    }
    stmt.free();
    res.json(getMemosWithImages(memos));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/memos/reminders', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM memos WHERE reminder_time IS NOT NULL AND is_completed = 0 ORDER BY reminder_time ASC');
    const memos = [];
    while (stmt.step()) {
      memos.push(stmt.getAsObject());
    }
    stmt.free();
    res.json(getMemosWithImages(memos));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/memos', (req, res) => {
  try {
    const { title, content, folder_id, reminder_time, images } = req.body;
    const now = new Date().toISOString();

    db.run('INSERT INTO memos (title, content, folder_id, reminder_time, is_completed, created_at, updated_at) VALUES (?, ?, ?, ?, 0, ?, ?)',
      [title, content || '', folder_id || null, reminder_time || null, now, now]);

    const result = db.exec('SELECT last_insert_rowid() as id');
    const memoId = result[0].values[0][0];

    if (images && images.length > 0) {
      const imgStmt = db.prepare('INSERT INTO images (memo_id, data, filename, mime_type, created_at) VALUES (?, ?, ?, ?, ?)');
      for (const img of images) {
        imgStmt.run([memoId, img.data, img.filename, img.mime_type, now]);
      }
      imgStmt.free();
    }

    saveDb();

    const newMemo = db.prepare('SELECT * FROM memos WHERE id = ?').get([memoId]);
    res.json({ ...newMemo, images: images || [] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/memos/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, folder_id, reminder_time, images } = req.body;
    const now = new Date().toISOString();

    db.run('UPDATE memos SET title = ?, content = ?, folder_id = ?, reminder_time = ?, updated_at = ? WHERE id = ?',
      [title, content || '', folder_id || null, reminder_time || null, now, id]);

    db.run('DELETE FROM images WHERE memo_id = ?', [id]);

    if (images && images.length > 0) {
      const imgStmt = db.prepare('INSERT INTO images (memo_id, data, filename, mime_type, created_at) VALUES (?, ?, ?, ?, ?)');
      for (const img of images) {
        imgStmt.run([id, img.data, img.filename, img.mime_type, now]);
      }
      imgStmt.free();
    }

    saveDb();

    const updatedMemo = db.prepare('SELECT * FROM memos WHERE id = ?').get([id]);
    res.json({ ...updatedMemo, images: images || [] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/memos/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.run('DELETE FROM images WHERE memo_id = ?', [id]);
    db.run('DELETE FROM memos WHERE id = ?', [id]);
    saveDb();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/memos/:id/move', (req, res) => {
  try {
    const { id } = req.params;
    const { folder_id } = req.body;
    const now = new Date().toISOString();
    db.run('UPDATE memos SET folder_id = ?, updated_at = ? WHERE id = ?', [folder_id, now, id]);
    saveDb();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/memos/:id/toggle', (req, res) => {
  try {
    const { id } = req.params;
    const { is_completed } = req.body;
    const now = new Date().toISOString();
    db.run('UPDATE memos SET is_completed = ?, updated_at = ? WHERE id = ?', [is_completed ? 1 : 0, now, id]);
    saveDb();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Database: ${DB_PATH}`);
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});