const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const ytSearch = require('yt-search');
const db = require('../db');
const authMiddleware = require('../middleware/authMiddleware');

// Get API Key from environment or hardcoded value (User asked to use this explicitly)
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'AIzaSyBwXjsofWJKqviukKwHdQJgSMDO9ioGP0o';
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

router.get('/videos', authMiddleware, async (req, res) => {
    try {
        const query = req.query.q;
        if (!query) return res.status(400).json({ error: 'Falta query de busca' });
        const result = await ytSearch(query);
        const allVideos = result.videos.slice(0, 10);
        let embeddableVideos = [];

        for (let i = 0; i < allVideos.length; i++) {
            const v = allVideos[i];
            try {
                // Tenta buscar metadados do oEmbed. Se for 401 Unauthorized, o embed é proibido.
                const oembedRes = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${v.videoId}&format=json`);
                if (oembedRes.ok) {
                    embeddableVideos.push({
                        id: v.videoId,
                        title: v.title,
                        thumbnail: v.thumbnail,
                        duration: v.timestamp
                    });
                }
            } catch (error) {
                // Silently skip
            }
            if (embeddableVideos.length >= 5) break;
        }

        res.json(embeddableVideos);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erro ao buscar vídeos' });
    }
});

// @route   POST /api/workouts/generate
// @desc    Gera um novo treino com IA e salva no banco
// @access  Private
router.post('/generate', authMiddleware, async (req, res) => {
    try {
        const { weight, height, days, minutes, level, goals, restrictions, style } = req.body;

        // Validation - weight/height are optional (may come from user profile)
        if (!days || !minutes || !level || !style) {
            return res.status(400).json({ error: 'Preencha todos os campos obrigatórios.' });
        }

        // 1. Build the prompt
        const prompt = `Crie um cronograma de treino completo em JSON, baseado no seguinte perfil:
        ${height ? `- Altura: ${height}cm` : ''}
        ${weight ? `- Peso: ${weight}kg` : ''}
        - Experiência: ${level}
        - Frequência: ${days} dias/semana
        - Duração: ${minutes} min/dia
        - Estilo: ${style}
        - Objetivo: ${goals || 'Condicionamento geral'}
        - Restrições: ${restrictions || 'Nenhuma'}

        REGRA IMPORTANTE para o campo "notes" de cada exercício:
        O campo "notes" NÃO deve ser uma descrição genérica do exercício.
        Ele DEVE conter INSTRUÇÃO TÉCNICA de execução: postura correta, respiração, ponto de tensão muscular ou erro comum a evitar.
        Exemplos corretos de "notes":
        - "Mantenha a coluna neutra, desça até 90° no joelho e expire ao subir"
        - "Cotovelo fixo ao lado do corpo, contraia o bíceps no topo e desça de forma controlada"
        - "Não arqueie as costas no empurrão, expire na fase concêntrica"
        - "Core ativado durante todo o movimento, evite elevar os quadris"
        Exemplos ERRADOS (não use): "Elevar batimentos cardíacos", "Fortalecer a musculatura", "Exercício funcional"

        A resposta DEVE ser estritamente um JSON no seguinte formato, sem formatação markdown ou texto extra:
        {
          "workout_plan": {
            "title": "Nome Curto do Plano",
            "summary": "Breve descrição técnica do objetivo do plano",
            "execution_guide": {
              "warmup": "Instrução de aquecimento pré-treino (2-3 frases práticas)",
              "cadence": "Orientação de cadência: tempo de subida, descida e pausa em cada repetição",
              "cooldown": "Instrução de resfriamento e alongamento 5-10min pós-treino",
              "weekly_tip": "Dica de progressão de carga ou recuperação para a semana"
            },
            "days": [
              {
                "day_number": 1,
                "focus": "Músculos alvo (ex: Peito e Tríceps)",
                "exercises": [
                  {
                    "name": "Nome do Exercício",
                    "sets": 3,
                    "reps": "10-12",
                    "rest_seconds": 60,
                    "notes": "Instrução técnica: postura, respiração ou erro a evitar neste exercício específico"
                  }
                ]
              }
            ]
          }
        }`;

        // 2. Call Gemini
        const model = genAI.getGenerativeModel({
            model: "gemini-2.5-flash",
            generationConfig: { responseMimeType: "application/json" }
        });
        const result = await model.generateContent(prompt);
        let responseText = result.response.text();

        // 3. Save to database
        const promptDataJSON = JSON.stringify({ weight, height, days, minutes, level, goals, restrictions, style });

        const insertSql = 'INSERT INTO workouts (user_id, prompt_data, plan_content) VALUES (?, ?, ?)';
        db.run(insertSql, [req.user.id, promptDataJSON, responseText], function (err) {
            if (err) {
                console.error("DB Insert Error", err);
                return res.status(500).json({ error: 'Erro ao salvar o treino no banco de dados.' });
            }

            // Return success with generated data
            res.status(201).json({
                id: this.lastID,
                message: 'Treino gerado e salvo com sucesso!',
                plan_content: responseText
            });
        });

    } catch (error) {
        console.error('Gemini Generate Error:', error);
        res.status(500).json({ error: 'Falha ao se comunicar com a inteligência artificial. Tente novamente mais tarde.' });
    }
});

// @route   GET /api/workouts
// @desc    Obtém todos os treinos do usuário logado
// @access  Private
router.get('/', authMiddleware, (req, res) => {
    const sql = 'SELECT * FROM workouts WHERE user_id = ? ORDER BY created_at DESC';

    db.all(sql, [req.user.id], (err, rows) => {
        if (err) {
            console.error("DB Fetch Error", err);
            return res.status(500).json({ error: 'Erro ao buscar treinamentos.' });
        }
        res.json(rows);
    });
});

// @route   DELETE /api/workouts/:id
// @desc    Remove um treino salvo do usuário logado
// @access  Private
router.delete('/:id', authMiddleware, (req, res) => {
    const workoutId = req.params.id;
    const userId = req.user.id;

    const sql = 'DELETE FROM workouts WHERE id = ? AND user_id = ?';
    db.run(sql, [workoutId, userId], function (err) {
        if (err) {
            console.error("DB Delete Error", err);
            return res.status(500).json({ error: 'Erro ao remover o treinamento.' });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Treino não encontrado ou não pertence a este usuário.' });
        }
        res.json({ message: 'Treinamento removido com sucesso.' });
    });
});

module.exports = router;
