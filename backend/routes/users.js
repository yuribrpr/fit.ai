const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const db = require('../db');
const authMiddleware = require('../middleware/authMiddleware');

// Configurando armazenamento de arquivo local
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        // Renomeia a imagem para userId-timestamp.ext para evitar colisoes
        cb(null, `${req.user.id}-${Date.now()}${path.extname(file.originalname)}`);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB MAX
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) cb(null, true);
        else cb(new Error('Formato de arquivo não suportado, por favor envie uma imagem.'));
    }
});

// @route   PUT /api/users/profile
// @desc    Atualiza peso, altura, marca como onboarded e envia avatar
// @access  Private
router.put('/profile', authMiddleware, upload.single('avatar'), (req, res) => {
    const userId = req.user.id;
    const { weight, height } = req.body;

    // Validate bounds
    if (!weight || !height) {
        return res.status(400).json({ error: 'Peso e altura são obrigatórios' });
    }

    // Se vier arquivo no multipart, salva a nova URL, senao mantem null ou anterior.
    // Vamos fazer dois sqls separados dependendo de if (req.file)
    if (req.file) {
        const avatarUrl = `/uploads/${req.file.filename}`;
        const sql = `UPDATE users SET weight = ?, height = ?, avatar_url = ?, is_onboarded = 1 WHERE id = ?`;
        db.run(sql, [weight, height, avatarUrl, userId], function (err) {
            if (err) return res.status(500).json({ error: 'Erro ao atualizar perfil com foto' });
            res.json({ message: 'Perfil e Foto atualizados', user: { weight, height, avatar_url: avatarUrl, is_onboarded: 1 } });
        });
    } else {
        const sql = `UPDATE users SET weight = ?, height = ?, is_onboarded = 1 WHERE id = ?`;
        db.run(sql, [weight, height, userId], function (err) {
            if (err) return res.status(500).json({ error: 'Erro ao atualizar perfil' });
            res.json({ message: 'Perfil atualizado', user: { weight, height, is_onboarded: 1 } });
        });
    }
});

// @route   GET /api/users/me
// @desc    Puxa informações atuais do perfil
// @access  Private
router.get('/me', authMiddleware, (req, res) => {
    db.get('SELECT id, username, weight, height, avatar_url, is_onboarded FROM users WHERE id = ?', [req.user.id], (err, row) => {
        if (err) return res.status(500).json({ error: 'Erro ao conectar no banco de dados' });
        if (!row) return res.status(404).json({ error: 'Usuário não encontrado' });
        res.json(row);
    });
});

module.exports = router;
