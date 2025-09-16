const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const { getDB } = require('../database/db');
const PDFProcessor = require('../utils/pdfProcessor');
const AIService = require('../utils/aiService');

const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}-${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  }
});

// Upload and process syllabus
router.post('/syllabus', upload.single('syllabus'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { studentName = 'Anonymous Student' } = req.body;
    const filePath = req.file.path;
    const db = getDB();

    // Extract text from PDF
    console.log('📄 Processing PDF...');
    const pdfData = await PDFProcessor.extractText(filePath);
    
    // Analyze syllabus content
    console.log('🔍 Analyzing syllabus...');
    const analysis = await PDFProcessor.analyzeSyllabus(pdfData.text);

    // Save to database
    const insertUser = new Promise((resolve, reject) => {
      db.run(
        `INSERT OR IGNORE INTO users (name, email) VALUES (?, ?)`,
        [studentName, `${studentName.toLowerCase().replace(' ', '_')}@student.com`],
        function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });

    const userId = await insertUser;

    const insertSyllabus = new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO syllabi (user_id, filename, original_name, file_path, content) VALUES (?, ?, ?, ?, ?)`,
        [userId, req.file.filename, req.file.originalname, filePath, pdfData.text],
        function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });

    const syllabusId = await insertSyllabus;

    console.log('✅ Syllabus processed and saved');

    res.json({
      success: true,
      syllabusId,
      fileName: req.file.originalname,
      analysis: {
        ...analysis,
        pageCount: pdfData.numPages
      },
      message: 'Syllabus uploaded and processed successfully!'
    });

  } catch (error) {
    console.error('Upload error:', error);
    
    // Clean up file if processing failed
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({ 
      error: 'Failed to process syllabus',
      details: error.message 
    });
  }
});

// Get uploaded syllabi
router.get('/syllabi/:userId?', (req, res) => {
  const db = getDB();
  const userId = req.params.userId;
  
  let query = `
    SELECT s.*, u.name as student_name 
    FROM syllabi s 
    LEFT JOIN users u ON s.user_id = u.id
  `;
  let params = [];
  
  if (userId) {
    query += ' WHERE s.user_id = ?';
    params = [userId];
  }
  
  query += ' ORDER BY s.processed_at DESC';

  db.all(query, params, (err, rows) => {
    if (err) {
      console.error('Database error:', err);
      res.status(500).json({ error: 'Failed to fetch syllabi' });
    } else {
      res.json(rows);
    }
  });
});

// Get specific syllabus content
router.get('/syllabus/:id', (req, res) => {
  const db = getDB();
  const syllabusId = req.params.id;

  db.get(
    'SELECT * FROM syllabi WHERE id = ?',
    [syllabusId],
    (err, row) => {
      if (err) {
        console.error('Database error:', err);
        res.status(500).json({ error: 'Failed to fetch syllabus' });
      } else if (!row) {
        res.status(404).json({ error: 'Syllabus not found' });
      } else {
        res.json(row);
      }
    }
  );
});

module.exports = router;