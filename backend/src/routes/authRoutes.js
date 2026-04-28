const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

module.exports = (db) => {
    const router = express.Router();

    // Register
    router.post('/register', async (req, res) => {
        try {
            const { username, email, password } = req.body;
            
            const existing = await db.getAsync(
                'SELECT id FROM users WHERE email = ? OR username = ?',
                [email, username]
            );
            
            if (existing) {
                return res.status(400).json({ error: 'User already exists' });
            }
            
            const hashedPassword = await bcrypt.hash(password, 10);
            const userCount = await db.getAsync('SELECT COUNT(*) as count FROM users');
            const isAdmin = userCount.count === 0 ? 1 : 0;
            
            const result = await db.runAsync(
                'INSERT INTO users (username, email, password_hash, is_admin) VALUES (?, ?, ?, ?)',
                [username, email, hashedPassword, isAdmin]
            );
            
            const token = jwt.sign(
                { id: result.lastID, username, is_admin: isAdmin },
                process.env.JWT_SECRET,
                { expiresIn: '7d' }
            );
            
            res.status(201).json({ 
                user: { id: result.lastID, username, email, is_admin: isAdmin }, 
                token 
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    });

    // Login
    router.post('/login', async (req, res) => {
        try {
            const { email, password } = req.body;
            
            const user = await db.getAsync(
                'SELECT id, username, email, password_hash, is_admin FROM users WHERE email = ?',
                [email]
            );
            
            if (!user) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }
            
            const valid = await bcrypt.compare(password, user.password_hash);
            if (!valid) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }
            
            const token = jwt.sign(
                { id: user.id, username: user.username, is_admin: user.is_admin },
                process.env.JWT_SECRET,
                { expiresIn: '7d' }
            );
            
            res.json({ 
                user: { id: user.id, username: user.username, email: user.email, is_admin: user.is_admin }, 
                token 
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    });

    return router;
};