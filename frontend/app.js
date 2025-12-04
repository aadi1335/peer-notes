// backend/server.js
const express = require("express");
const multer = require("multer");
const path = require("path");
const cors = require("cors");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json()); // Add this to parse JSON bodies

// Ensure uploads folder exists
const UPLOAD_ROOT = path.join(__dirname, "uploads");
if (!fs.existsSync(UPLOAD_ROOT)) {
  fs.mkdirSync(UPLOAD_ROOT, { recursive: true });
  console.log("Created uploads folder");
}

// Initialize notes database
const NOTES_DB_PATH = path.join(__dirname, "notes-db.json");

// Initialize database if it doesn't exist
if (!fs.existsSync(NOTES_DB_PATH)) {
  const initialData = {
    notes: [],
    subjects: [
      { id: "cs101", code: "CS101", name: "Introduction to Computer Science", description: "Fundamentals of programming and algorithms", notesCount: 0, icon: "💻" },
      { id: "math201", code: "MATH201", name: "Calculus I", description: "Differential and integral calculus", notesCount: 0, icon: "📊" },
      { id: "phy101", code: "PHY101", name: "Physics Fundamentals", description: "Basic principles of mechanics and thermodynamics", notesCount: 0, icon: "⚛️" },
      { id: "eng101", code: "ENG101", name: "English Composition", description: "Writing and communication skills", notesCount: 0, icon: "📝" },
      { id: "bio101", code: "BIO101", name: "Biology Basics", description: "Introduction to cellular biology", notesCount: 0, icon: "🧬" }
    ]
  };
  fs.writeFileSync(NOTES_DB_PATH, JSON.stringify(initialData, null, 2));
  console.log("Created notes database with initial subjects");
}

// Helper functions for database
const readDatabase = () => {
  try {
    const data = fs.readFileSync(NOTES_DB_PATH, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading database:", error);
    return { notes: [], subjects: [] };
  }
};

const writeDatabase = (data) => {
  try {
    fs.writeFileSync(NOTES_DB_PATH, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error("Error writing to database:", error);
    return false;
  }
};

// Update subject notes count
const updateSubjectNotesCount = (subjectId) => {
  const db = readDatabase();
  const subjectNotes = db.notes.filter(note => note.subjectId === subjectId);
  const subject = db.subjects.find(s => s.id === subjectId);
  if (subject) {
    subject.notesCount = subjectNotes.length;
  }
  writeDatabase(db);
};

// Multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_ROOT);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1e9) + path.extname(file.originalname);
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = ["pdf", "doc", "docx", "zip"];
    const ext = (file.originalname.split(".").pop() || "").toLowerCase();

    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error("Invalid file type"));
  },
});

// API Endpoints

// 1. Get all subjects
app.get("/api/subjects", (req, res) => {
  try {
    const db = readDatabase();
    res.json({
      ok: true,
      subjects: db.subjects
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// 2. Get notes by subject ID
app.get("/api/subjects/:subjectId/notes", (req, res) => {
  try {
    const { subjectId } = req.params;
    const db = readDatabase();
    const subjectNotes = db.notes.filter(note => note.subjectId === subjectId);
    
    res.json({
      ok: true,
      notes: subjectNotes,
      count: subjectNotes.length
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// 3. Upload notes
app.post("/api/upload", upload.single("file"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file provided" });
    }

    const { title, description, subjectId } = req.body;
    
    if (!title || !description || !subjectId) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Check if subject exists
    const db = readDatabase();
    const subject = db.subjects.find(s => s.id === subjectId);
    if (!subject) {
      return res.status(404).json({ error: "Subject not found" });
    }

    // Create note object
    const note = {
      id: Date.now().toString(),
      title,
      description,
      subjectId,
      subjectName: subject.name,
      subjectCode: subject.code,
      fileName: req.file.originalname,
      storedFileName: req.file.filename,
      fileUrl: `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`,
      fileSize: req.file.size,
      fileType: req.file.mimetype,
      uploadDate: new Date().toISOString().split('T')[0], // YYYY-MM-DD
      uploadTime: new Date().toISOString(),
      downloadCount: 0
    };

    // Save to database
    db.notes.push(note);
    writeDatabase(db);
    
    // Update subject notes count
    updateSubjectNotesCount(subjectId);

    res.json({
      ok: true,
      message: "Notes uploaded successfully",
      note: note
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Server error" });
  }
});

// 4. Increment download count
app.post("/api/notes/:noteId/download", (req, res) => {
  try {
    const { noteId } = req.params;
    const db = readDatabase();
    
    const noteIndex = db.notes.findIndex(note => note.id === noteId);
    if (noteIndex === -1) {
      return res.status(404).json({ error: "Note not found" });
    }
    
    db.notes[noteIndex].downloadCount += 1;
    writeDatabase(db);
    
    res.json({
      ok: true,
      downloadCount: db.notes[noteIndex].downloadCount
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// 5. Get all notes (for search)
app.get("/api/notes", (req, res) => {
  try {
    const db = readDatabase();
    res.json({
      ok: true,
      notes: db.notes
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// 6. Search notes
app.get("/api/search", (req, res) => {
  try {
    const { q } = req.query;
    const db = readDatabase();
    
    if (!q) {
      return res.json({
        ok: true,
        notes: db.notes,
        subjects: db.subjects
      });
    }
    
    const searchTerm = q.toLowerCase();
    
    // Search in notes
    const filteredNotes = db.notes.filter(note => 
      note.title.toLowerCase().includes(searchTerm) ||
      note.description.toLowerCase().includes(searchTerm) ||
      note.subjectName.toLowerCase().includes(searchTerm) ||
      note.subjectCode.toLowerCase().includes(searchTerm)
    );
    
    // Search in subjects
    const filteredSubjects = db.subjects.filter(subject =>
      subject.name.toLowerCase().includes(searchTerm) ||
      subject.code.toLowerCase().includes(searchTerm) ||
      subject.description.toLowerCase().includes(searchTerm)
    );
    
    res.json({
      ok: true,
      notes: filteredNotes,
      subjects: filteredSubjects
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// 7. Get note by ID
app.get("/api/notes/:noteId", (req, res) => {
  try {
    const { noteId } = req.params;
    const db = readDatabase();
    
    const note = db.notes.find(n => n.id === noteId);
    if (!note) {
      return res.status(404).json({ error: "Note not found" });
    }
    
    res.json({
      ok: true,
      note: note
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// Serve uploaded files publicly
app.use("/uploads", express.static(UPLOAD_ROOT));

// Run server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`);
  console.log(`📁 Uploads folder: ${UPLOAD_ROOT}`);
  console.log(`📊 Database file: ${NOTES_DB_PATH}`);
});