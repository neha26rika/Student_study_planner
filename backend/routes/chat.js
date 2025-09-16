const express = require('express');
const { getDB } = require('../database/db');
const AIService = require('../utils/aiService');

const router = express.Router();
const aiService = new AIService();

// Chat with AI assistant
router.post('/message', async (req, res) => {
  try {
    const { message, syllabusId, userId } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const db = getDB();
    let context = '';

    // Get syllabus content for context if provided
    if (syllabusId) {
      const syllabus = await new Promise((resolve, reject) => {
        db.get(
          'SELECT content FROM syllabi WHERE id = ?',
          [syllabusId],
          (err, row) => {
            if (err) reject(err);
            else resolve(row);
          }
        );
      });

      if (syllabus) {
        // Use first 1000 characters of syllabus as context
        context = syllabus.content.substring(0, 1000);
      }
    }

    console.log('🤖 Processing chat message...');

    // Get AI response
    const response = await aiService.chatResponse(message, context);

    // Save chat history if user ID is provided
    if (userId) {
      try {
        await new Promise((resolve, reject) => {
          db.run(
            `INSERT INTO chat_history (user_id, syllabus_id, message, response) VALUES (?, ?, ?, ?)`,
            [userId, syllabusId || null, message, response],
            function(err) {
              if (err) reject(err);
              else resolve(this.lastID);
            }
          );
        });
      } catch (dbError) {
        console.error('Failed to save chat history:', dbError);
        // Continue without saving - don't fail the whole request
      }
    }

    console.log('✅ Chat response generated');

    res.json({
      success: true,
      response,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ 
      error: 'Failed to process message',
      details: error.message 
    });
  }
});

// Get chat history
router.get('/history/:userId/:syllabusId?', (req, res) => {
  const db = getDB();
  const { userId, syllabusId } = req.params;
  
  let query = 'SELECT * FROM chat_history WHERE user_id = ?';
  let params = [userId];
  
  if (syllabusId && syllabusId !== 'undefined') {
    query += ' AND syllabus_id = ?';
    params.push(syllabusId);
  }
  
  query += ' ORDER BY timestamp DESC LIMIT 50';

  db.all(query, params, (err, rows) => {
    if (err) {
      console.error('Database error:', err);
      res.status(500).json({ error: 'Failed to fetch chat history' });
    } else {
      res.json(rows || []);
    }
  });
});

// Clear chat history
router.delete('/history/:userId/:syllabusId?', (req, res) => {
  const db = getDB();
  const { userId, syllabusId } = req.params;
  
  let query = 'DELETE FROM chat_history WHERE user_id = ?';
  let params = [userId];
  
  if (syllabusId && syllabusId !== 'undefined') {
    query += ' AND syllabus_id = ?';
    params.push(syllabusId);
  }

  db.run(query, params, function(err) {
    if (err) {
      console.error('Database error:', err);
      res.status(500).json({ error: 'Failed to clear chat history' });
    } else {
      res.json({ 
        success: true, 
        deletedCount: this.changes || 0,
        message: 'Chat history cleared successfully' 
      });
    }
  });
});

// Health check for chat service
router.get('/health', (req, res) => {
  res.json({ 
    status: 'Chat service is running',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;