use rusqlite::{Connection, params};
use serde::{Deserialize, Serialize};
use std::sync::Mutex;
use std::fs;
use tauri::State;
use directories::ProjectDirs;
use std::path::PathBuf;

struct AppState {
    db: Mutex<Connection>,
    db_path: Mutex<PathBuf>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Folder {
    id: i64,
    name: String,
    created_at: String,
    updated_at: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct MemoImage {
    id: i64,
    memo_id: i64,
    data: String,
    filename: Option<String>,
    mime_type: String,
    created_at: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Memo {
    id: i64,
    folder_id: Option<i64>,
    title: String,
    content: String,
    reminder_time: Option<String>,
    is_completed: bool,
    created_at: String,
    updated_at: String,
    images: Vec<MemoImage>,
}

#[derive(Debug, Deserialize)]
struct CreateMemoRequest {
    title: String,
    content: String,
    folder_id: Option<i64>,
    reminder_time: Option<String>,
    images: Vec<CreateImageRequest>,
}

#[derive(Debug, Deserialize)]
struct CreateImageRequest {
    data: String,
    filename: Option<String>,
    mime_type: String,
}

#[derive(Debug, Deserialize)]
struct UpdateMemoRequest {
    title: String,
    content: String,
    folder_id: Option<i64>,
    reminder_time: Option<String>,
    images: Vec<CreateImageRequest>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct AppConfig {
    database_path: Option<String>,
}

fn get_config_dir() -> Option<PathBuf> {
    ProjectDirs::from("com", "webmemo", "WebMemo").map(|d| d.config_dir().to_path_buf())
}

fn get_default_db_path() -> PathBuf {
    if let Some(proj_dirs) = ProjectDirs::from("com", "webmemo", "WebMemo") {
        let data_dir = proj_dirs.data_dir();
        fs::create_dir_all(data_dir).ok();
        data_dir.join("web-memo.db")
    } else {
        PathBuf::from("web-memo.db")
    }
}

fn load_db_path_from_config() -> PathBuf {
    let config = load_config();
    if let Some(custom_path) = config.database_path {
        let path = PathBuf::from(&custom_path);
        if path.is_absolute() {
            return path;
        }
    }
    get_default_db_path()
}

fn load_config() -> AppConfig {
    if let Some(config_dir) = get_config_dir() {
        let config_path = config_dir.join("config.json");
        if config_path.exists() {
            if let Ok(content) = fs::read_to_string(&config_path) {
                if let Ok(config) = serde_json::from_str::<AppConfig>(&content) {
                    return config;
                }
            }
        }
    }
    AppConfig { database_path: None }
}

fn save_config(config: &AppConfig) -> Result<(), String> {
    if let Some(config_dir) = get_config_dir() {
        fs::create_dir_all(&config_dir).map_err(|e| e.to_string())?;
        let config_path = config_dir.join("config.json");
        let content = serde_json::to_string_pretty(config).map_err(|e| e.to_string())?;
        fs::write(config_path, content).map_err(|e| e.to_string())?;
    }
    Ok(())
}

fn get_db_path(state: &State<AppState>) -> PathBuf {
    let config = load_config();
    if let Some(custom_path) = config.database_path {
        let path = PathBuf::from(&custom_path);
        if path.is_absolute() {
            return path;
        }
    }
    state.db_path.lock().unwrap().clone()
}

fn init_db(conn: &Connection) -> Result<(), rusqlite::Error> {
    conn.execute(
        "CREATE TABLE IF NOT EXISTS folders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        )",
        [],
    )?;

    conn.execute(
        "CREATE TABLE IF NOT EXISTS memos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            folder_id INTEGER,
            title TEXT NOT NULL,
            content TEXT,
            reminder_time DATETIME,
            is_completed BOOLEAN NOT NULL DEFAULT FALSE,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (folder_id) REFERENCES folders(id) ON DELETE SET NULL
        )",
        [],
    )?;

    conn.execute(
        "CREATE TABLE IF NOT EXISTS images (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            memo_id INTEGER NOT NULL,
            data TEXT NOT NULL,
            filename TEXT,
            mime_type TEXT NOT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (memo_id) REFERENCES memos(id) ON DELETE CASCADE
        )",
        [],
    )?;

    Ok(())
}

fn get_images_by_memo_id(conn: &Connection, memo_id: i64) -> Vec<MemoImage> {
    let mut stmt = match conn.prepare("SELECT * FROM images WHERE memo_id = ?") {
        Ok(stmt) => stmt,
        Err(_) => return vec![],
    };

    let images = stmt.query_map(params![memo_id], |row| {
        Ok(MemoImage {
            id: row.get(0)?,
            memo_id: row.get(1)?,
            data: row.get(2)?,
            filename: row.get(3)?,
            mime_type: row.get(4)?,
            created_at: row.get(5)?,
        })
    });

    match images {
        Ok(img_iter) => img_iter.filter_map(|r| r.ok()).collect(),
        Err(_) => vec![],
    }
}

#[tauri::command]
fn get_database_path(state: State<AppState>) -> String {
    get_db_path(&state).to_string_lossy().to_string()
}

#[tauri::command]
fn set_database_path(_state: State<AppState>, new_path: String) -> Result<(), String> {
    let mut config = load_config();
    config.database_path = Some(new_path.clone());
    save_config(&config)?;
    Ok(())
}

#[tauri::command]
fn migrate_database(state: State<AppState>, new_path: String) -> Result<String, String> {
    let current_path = get_db_path(&state);
    let new_path_buf = PathBuf::from(&new_path);

    if new_path_buf.is_file() {
        return Err("目标路径已存在文件".to_string());
    }

    if let Some(parent) = new_path_buf.parent() {
        fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    }

    fs::copy(&current_path, &new_path_buf).map_err(|e| format!("复制文件失败: {}", e))?;

    let mut config = load_config();
    config.database_path = Some(new_path.clone());
    save_config(&config)?;

    *state.db_path.lock().unwrap() = new_path_buf;

    Ok(new_path)
}

#[tauri::command]
fn get_folders(state: State<AppState>) -> Result<Vec<Folder>, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare("SELECT * FROM folders ORDER BY created_at DESC").map_err(|e| e.to_string())?;

    let folders_iter = stmt.query_map([], |row| {
        Ok(Folder {
            id: row.get(0)?,
            name: row.get(1)?,
            created_at: row.get(2)?,
            updated_at: row.get(3)?,
        })
    }).map_err(|e| e.to_string())?;

    let mut result = Vec::new();
    for folder in folders_iter {
        if let Ok(f) = folder {
            result.push(f);
        }
    }
    Ok(result)
}

#[tauri::command]
fn create_folder(state: State<AppState>, name: String) -> Result<Folder, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    let now = chrono::Utc::now().to_rfc3339();

    conn.execute(
        "INSERT INTO folders (name, created_at, updated_at) VALUES (?, ?, ?)",
        params![name, now, now],
    ).map_err(|e| e.to_string())?;

    let id = conn.last_insert_rowid();

    Ok(Folder {
        id,
        name,
        created_at: now.clone(),
        updated_at: now,
    })
}

#[tauri::command]
fn update_folder(state: State<AppState>, id: i64, name: String) -> Result<Folder, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    let now = chrono::Utc::now().to_rfc3339();

    conn.execute(
        "UPDATE folders SET name = ?, updated_at = ? WHERE id = ?",
        params![name, now, id],
    ).map_err(|e| e.to_string())?;

    Ok(Folder {
        id,
        name,
        created_at: String::new(),
        updated_at: now,
    })
}

#[tauri::command]
fn delete_folder(state: State<AppState>, id: i64) -> Result<(), String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM folders WHERE id = ?", params![id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn get_memos(state: State<AppState>) -> Result<Vec<Memo>, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare("SELECT * FROM memos ORDER BY created_at DESC").map_err(|e| e.to_string())?;

    let memos_iter = stmt.query_map([], |row| {
        Ok(Memo {
            id: row.get(0)?,
            folder_id: row.get(1)?,
            title: row.get(2)?,
            content: row.get(3)?,
            reminder_time: row.get(4)?,
            is_completed: row.get(5)?,
            created_at: row.get(6)?,
            updated_at: row.get(7)?,
            images: vec![],
        })
    }).map_err(|e| e.to_string())?;

    let mut result = Vec::new();
    for memo_result in memos_iter {
        if let Ok(mut m) = memo_result {
            m.images = get_images_by_memo_id(&conn, m.id);
            result.push(m);
        }
    }
    Ok(result)
}

#[tauri::command]
fn get_memos_by_folder(state: State<AppState>, folder_id: Option<i64>) -> Result<Vec<Memo>, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;

    let mut result = Vec::new();

    let memos: Vec<Memo> = if folder_id.is_none() {
        let mut stmt = conn.prepare("SELECT * FROM memos WHERE folder_id IS NULL ORDER BY created_at DESC")
            .map_err(|e| e.to_string())?;
        let iter = stmt.query_map([], |row| {
            Ok(Memo {
                id: row.get(0)?,
                folder_id: row.get(1)?,
                title: row.get(2)?,
                content: row.get(3)?,
                reminder_time: row.get(4)?,
                is_completed: row.get(5)?,
                created_at: row.get(6)?,
                updated_at: row.get(7)?,
                images: vec![],
            })
        }).map_err(|e| e.to_string())?;

        iter.filter_map(|r| r.ok()).collect()
    } else {
        let fid = folder_id.unwrap();
        let mut stmt = conn.prepare("SELECT * FROM memos WHERE folder_id = ? ORDER BY created_at DESC")
            .map_err(|e| e.to_string())?;
        let iter = stmt.query_map(params![fid], |row| {
            Ok(Memo {
                id: row.get(0)?,
                folder_id: row.get(1)?,
                title: row.get(2)?,
                content: row.get(3)?,
                reminder_time: row.get(4)?,
                is_completed: row.get(5)?,
                created_at: row.get(6)?,
                updated_at: row.get(7)?,
                images: vec![],
            })
        }).map_err(|e| e.to_string())?;

        iter.filter_map(|r| r.ok()).collect()
    };

    for mut m in memos {
        m.images = get_images_by_memo_id(&conn, m.id);
        result.push(m);
    }

    Ok(result)
}

#[tauri::command]
fn get_reminders(state: State<AppState>) -> Result<Vec<Memo>, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare("SELECT * FROM memos WHERE reminder_time IS NOT NULL AND is_completed = 0 ORDER BY reminder_time ASC")
        .map_err(|e| e.to_string())?;

    let memos_iter = stmt.query_map([], |row| {
        Ok(Memo {
            id: row.get(0)?,
            folder_id: row.get(1)?,
            title: row.get(2)?,
            content: row.get(3)?,
            reminder_time: row.get(4)?,
            is_completed: row.get(5)?,
            created_at: row.get(6)?,
            updated_at: row.get(7)?,
            images: vec![],
        })
    }).map_err(|e| e.to_string())?;

    let mut result = Vec::new();
    for memo_result in memos_iter {
        if let Ok(mut m) = memo_result {
            m.images = get_images_by_memo_id(&conn, m.id);
            result.push(m);
        }
    }
    Ok(result)
}

#[tauri::command]
fn create_memo(state: State<AppState>, data: CreateMemoRequest) -> Result<Memo, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    let now = chrono::Utc::now().to_rfc3339();

    conn.execute(
        "INSERT INTO memos (title, content, folder_id, reminder_time, is_completed, created_at, updated_at) VALUES (?, ?, ?, ?, 0, ?, ?)",
        params![data.title, data.content, data.folder_id, data.reminder_time, now, now],
    ).map_err(|e| e.to_string())?;

    let memo_id = conn.last_insert_rowid();

    if !data.images.is_empty() {
        let mut img_stmt = conn.prepare("INSERT INTO images (memo_id, data, filename, mime_type, created_at) VALUES (?, ?, ?, ?, ?)")
            .map_err(|e| e.to_string())?;
        for img in &data.images {
            img_stmt.execute(params![memo_id, img.data, img.filename, img.mime_type, now])
                .map_err(|e| e.to_string())?;
        }
    }

    let mut stmt = conn.prepare("SELECT * FROM memos WHERE id = ?").map_err(|e| e.to_string())?;
    let memo = stmt.query_row(params![memo_id], |row| {
        Ok(Memo {
            id: row.get(0)?,
            folder_id: row.get(1)?,
            title: row.get(2)?,
            content: row.get(3)?,
            reminder_time: row.get(4)?,
            is_completed: row.get(5)?,
            created_at: row.get(6)?,
            updated_at: row.get(7)?,
            images: vec![],
        })
    }).map_err(|e| e.to_string())?;

    let images = get_images_by_memo_id(&conn, memo_id);
    Ok(Memo { images, ..memo })
}

#[tauri::command]
fn update_memo(state: State<AppState>, id: i64, data: UpdateMemoRequest) -> Result<Memo, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    let now = chrono::Utc::now().to_rfc3339();

    conn.execute(
        "UPDATE memos SET title = ?, content = ?, folder_id = ?, reminder_time = ?, updated_at = ? WHERE id = ?",
        params![data.title, data.content, data.folder_id, data.reminder_time, now, id],
    ).map_err(|e| e.to_string())?;

    conn.execute("DELETE FROM images WHERE memo_id = ?", params![id])
        .map_err(|e| e.to_string())?;

    if !data.images.is_empty() {
        let mut img_stmt = conn.prepare("INSERT INTO images (memo_id, data, filename, mime_type, created_at) VALUES (?, ?, ?, ?, ?)")
            .map_err(|e| e.to_string())?;
        for img in &data.images {
            img_stmt.execute(params![id, img.data, img.filename, img.mime_type, now])
                .map_err(|e| e.to_string())?;
        }
    }

    let mut stmt = conn.prepare("SELECT * FROM memos WHERE id = ?").map_err(|e| e.to_string())?;
    let memo = stmt.query_row(params![id], |row| {
        Ok(Memo {
            id: row.get(0)?,
            folder_id: row.get(1)?,
            title: row.get(2)?,
            content: row.get(3)?,
            reminder_time: row.get(4)?,
            is_completed: row.get(5)?,
            created_at: row.get(6)?,
            updated_at: row.get(7)?,
            images: vec![],
        })
    }).map_err(|e| e.to_string())?;

    let images = get_images_by_memo_id(&conn, id);
    Ok(Memo { images, ..memo })
}

#[tauri::command]
fn delete_memo(state: State<AppState>, id: i64) -> Result<(), String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM images WHERE memo_id = ?", params![id])
        .map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM memos WHERE id = ?", params![id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn move_memo(state: State<AppState>, id: i64, folder_id: Option<i64>) -> Result<(), String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    let now = chrono::Utc::now().to_rfc3339();
    conn.execute(
        "UPDATE memos SET folder_id = ?, updated_at = ? WHERE id = ?",
        params![folder_id, now, id],
    ).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn toggle_memo(state: State<AppState>, id: i64, is_completed: bool) -> Result<(), String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    let now = chrono::Utc::now().to_rfc3339();
    conn.execute(
        "UPDATE memos SET is_completed = ?, updated_at = ? WHERE id = ?",
        params![is_completed, now, id],
    ).map_err(|e| e.to_string())?;
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let db_path = load_db_path_from_config();
    let conn = Connection::open(&db_path).expect("Failed to open database");
    init_db(&conn).expect("Failed to initialize database");

    tauri::Builder::default()
        .manage(AppState { db: Mutex::new(conn), db_path: Mutex::new(db_path) })
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_database_path,
            set_database_path,
            migrate_database,
            get_folders,
            create_folder,
            update_folder,
            delete_folder,
            get_memos,
            get_memos_by_folder,
            get_reminders,
            create_memo,
            update_memo,
            delete_memo,
            move_memo,
            toggle_memo,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}