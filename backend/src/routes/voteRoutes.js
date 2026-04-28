const express = require('express');
const { auth } = require('../middleware/auth');

module.exports = (db) => {
    const router = express.Router();

    // Vote on a poll
    router.post('/:pollId/vote', auth, async (req, res) => {
        try {
            const { pollId } = req.params;
            const { optionId } = req.body;
            const userId = req.user.id;
            
            // Check if already voted
            const existing = await db.getAsync(
                'SELECT id FROM votes WHERE user_id = ? AND poll_id = ?',
                [userId, pollId]
            );
            
            if (existing) {
                return res.status(400).json({ error: 'Already voted' });
            }
            
            // Record vote
            await db.runAsync(
                'INSERT INTO votes (user_id, poll_id, option_id) VALUES (?, ?, ?)',
                [userId, pollId, optionId]
            );
            
            // Update vote count
            await db.runAsync(
                'UPDATE options SET vote_count = vote_count + 1 WHERE id = ?',
                [optionId]
            );
            
            // Get updated results
            const results = await db.allAsync(
                `SELECT o.id, o.option_text, o.vote_count,
                 ROUND(CAST(o.vote_count AS REAL) / NULLIF((SELECT SUM(vote_count) FROM options WHERE poll_id = ?), 0) * 100, 1) as percentage
                 FROM options o WHERE o.poll_id = ?`,
                [pollId, pollId]
            );
            
            // Emit real-time update
            const io = req.app.get('io');
            io.to(`poll-${pollId}`).emit('vote-update', results);
            
            res.json({ success: true, results });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    });

    // Get results
    router.get('/:pollId/results', auth, async (req, res) => {
        try {
            const { pollId } = req.params;
            
            const results = await db.allAsync(
                `SELECT o.id, o.option_text, o.vote_count,
                 ROUND(CAST(o.vote_count AS REAL) / NULLIF((SELECT SUM(vote_count) FROM options WHERE poll_id = ?), 0) * 100, 1) as percentage
                 FROM options o WHERE o.poll_id = ?`,
                [pollId, pollId]
            );
            
            res.json(results);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    });

    return router;
};