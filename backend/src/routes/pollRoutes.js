const express = require('express');
const { auth, isAdmin } = require('../middleware/auth');

module.exports = (db) => {
    const router = express.Router();

    // Get all polls
    router.get('/', auth, async (req, res) => {
        try {
            const polls = await db.allAsync(
                'SELECT * FROM polls WHERE is_active = 1 ORDER BY created_at DESC'
            );
            res.json(polls);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    });

    // Create poll (admin only)
    router.post('/admin/polls', auth, isAdmin, async (req, res) => {
        try {
            const { title, description, options } = req.body;
            
            const result = await db.runAsync(
                'INSERT INTO polls (title, description, created_by) VALUES (?, ?, ?)',
                [title, description, req.user.id]
            );
            
            const pollId = result.lastID;
            
            // Add options
            for (const optionText of options) {
                await db.runAsync(
                    'INSERT INTO options (poll_id, option_text) VALUES (?, ?)',
                    [pollId, optionText]
                );
            }
            
            res.status(201).json({ id: pollId, message: 'Poll created' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    });

    return router;
};