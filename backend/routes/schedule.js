const express = require('express');
const { getDB } = require('../database/db');
const AIService = require('../utils/aiService');

const router = express.Router();
const aiService = new AIService();

// Generate study schedule
router.post('/generate/:syllabusId', async (req, res) => {
  try {
    const { syllabusId } = req.params;
    const preferences = req.body;
    const db = getDB();

    // Get syllabus content
    const syllabus = await new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM syllabi WHERE id = ?',
        [syllabusId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });

    if (!syllabus) {
      return res.status(404).json({ error: 'Syllabus not found' });
    }

    console.log('🤖 Generating AI study schedule...');
    
    // Generate schedule using AI
    const schedule = await aiService.generateStudySchedule(syllabus.content, preferences);

    // Save schedule to database
    await new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO study_schedules (syllabus_id, schedule_data) VALUES (?, ?)`,
        [syllabusId, JSON.stringify(schedule)],
        function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });

    console.log('✅ Study schedule generated and saved');

    res.json({
      success: true,
      schedule,
      message: 'Study schedule generated successfully!'
    });

  } catch (error) {
    console.error('Schedule generation error:', error);
    res.status(500).json({ 
      error: 'Failed to generate study schedule',
      details: error.message 
    });
  }
});

// Generate practice questions
router.post('/questions/:syllabusId', async (req, res) => {
  try {
    const { syllabusId } = req.params;
    const { count = 10, difficulty = 'mixed' } = req.body;
    const db = getDB();

    // Get syllabus content
    const syllabus = await new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM syllabi WHERE id = ?',
        [syllabusId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });

    if (!syllabus) {
      return res.status(404).json({ error: 'Syllabus not found' });
    }

    console.log('🤖 Generating practice questions...');

    // Generate questions using AI
    const questions = await aiService.generateQuestions(syllabus.content, { count, difficulty });

    // Save questions to database
    const savePromises = questions.map(question => {
      return new Promise((resolve, reject) => {
        db.run(
          `INSERT INTO questions (syllabus_id, question, answer, difficulty_level, topic) VALUES (?, ?, ?, ?, ?)`,
          [syllabusId, question.question, question.answer, question.difficulty, question.topic || 'General'],
          function(err) {
            if (err) reject(err);
            else resolve(this.lastID);
          }
        );
      });
    });

    await Promise.all(savePromises);

    console.log('✅ Practice questions generated and saved');

    res.json({
      success: true,
      questions,
      message: 'Practice questions generated successfully!'
    });

  } catch (error) {
    console.error('Question generation error:', error);
    res.status(500).json({ 
      error: 'Failed to generate questions',
      details: error.message 
    });
  }
});

// Get saved schedules
router.get('/schedules/:syllabusId', (req, res) => {
  const db = getDB();
  const { syllabusId } = req.params;

  db.all(
    'SELECT * FROM study_schedules WHERE syllabus_id = ? ORDER BY created_at DESC',
    [syllabusId],
    (err, rows) => {
      if (err) {
        console.error('Database error:', err);
        res.status(500).json({ error: 'Failed to fetch schedules' });
      } else {
        const schedules = rows.map(row => ({
          ...row,
          schedule_data: JSON.parse(row.schedule_data)
        }));
        res.json(schedules);
      }
    }
  );
});

// Get saved questions
router.get('/questions/:syllabusId', (req, res) => {
  const db = getDB();
  const { syllabusId } = req.params;

  db.all(
    'SELECT * FROM questions WHERE syllabus_id = ? ORDER BY created_at DESC',
    [syllabusId],
    (err, rows) => {
      if (err) {
        console.error('Database error:', err);
        res.status(500).json({ error: 'Failed to fetch questions' });
      } else {
        res.json(rows);
      }
    }
  );
});

module.exports = router;