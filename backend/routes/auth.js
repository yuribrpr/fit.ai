const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-change-in-prod';

// Registrar Usuário
router.post('/register', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Usuário e senha são obrigatórios' });
    }

    try {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const checkSql = 'SELECT * FROM users WHERE username = ?';
        db.get(checkSql, [username], (err, row) => {
            if (err) {
                return res.status(500).json({ error: 'Erro no banco de dados' });
            }
            if (row) {
                return res.status(409).json({ error: 'Nome de usuário já existe' });
            }

            const insertSql = 'INSERT INTO users (username, password) VALUES (?, ?)';
            db.run(insertSql, [username, hashedPassword], function (err) {
                if (err) {
                    return res.status(500).json({ error: 'Erro ao registrar usuário' });
                }

                // Auto login after register
                const token = jwt.sign({ id: this.lastID, username }, JWT_SECRET, { expiresIn: '1h' });
                res.status(201).json({
                    message: 'Usuário registrado com sucesso',
                    token,
                    user: { id: this.lastID, username, is_onboarded: 0, avatar_url: null, weight: null, height: null }
                });
            });
        });
    } catch (error) {
        res.status(500).json({ error: 'Erro no servidor' });
    }
});

// Login Usuário
router.post('/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Usuário e senha são obrigatórios' });
    }

    const sql = 'SELECT * FROM users WHERE username = ?';
    db.get(sql, [username], async (err, user) => {
        if (err) {
            return res.status(500).json({ error: 'Erro no banco de dados' });
        }
        if (!user) {
            return res.status(401).json({ error: 'Credenciais inválidas' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Credenciais inválidas' });
        }

        const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '1h' });
        res.json({
            message: 'Login realizado com sucesso',
            token,
            user: {
                id: user.id,
                username: user.username,
                is_onboarded: user.is_onboarded || 0,
                avatar_url: user.avatar_url,
                weight: user.weight,
                height: user.height
            }
        });
    });
});

module.exports = router;
