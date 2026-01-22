require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'seu-segredo-super-secreto-mude-em-producao';

const pool = new Pool({
  user: process.env.DB_USER || 'conta',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'questoes_concursos',
  password: process.env.DB_PASSWORD || '',
  port: process.env.DB_PORT || 5432,
});

pool.on('error', (err) => {
  console.error('Erro inesperado no pool:', err);
});

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token não fornecido' });
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Token inválido' });
    req.user = user;
    next();
  });
};

// Middleware para verificar se é editor
const authenticateEditor = async (req, res, next) => {
  try {
    const result = await pool.query('SELECT tipo FROM usuarios WHERE id = $1', [req.user.id]);
    if (result.rows.length === 0 || result.rows[0].tipo !== 'editor') {
      return res.status(403).json({ error: 'Acesso negado. Apenas editores podem realizar esta ação.' });
    }
    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao verificar permissões' });
  }
};

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const userExists = await pool.query('SELECT * FROM usuarios WHERE email = $1', [email]);
    if (userExists.rows.length > 0) return res.status(400).json({ error: 'Email já cadastrado' });
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query('INSERT INTO usuarios (nome, email, senha, tipo) VALUES ($1, $2, $3, $4) RETURNING id, nome, email, tipo', [name, email, hashedPassword, 'aluno']);
    const user = result.rows[0];
    const token = jwt.sign({ id: user.id, email: user.email, tipo: user.tipo }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, nome: user.nome, email: user.email, tipo: user.tipo } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao registrar usuário' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await pool.query('SELECT * FROM usuarios WHERE email = $1', [email]);
    if (result.rows.length === 0) return res.status(401).json({ error: 'Email ou senha incorretos' });
    const user = result.rows[0];
    const validPassword = await bcrypt.compare(password, user.senha);
    if (!validPassword) return res.status(401).json({ error: 'Email ou senha incorretos' });
    const token = jwt.sign({ id: user.id, email: user.email, tipo: user.tipo }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, nome: user.nome, email: user.email, tipo: user.tipo } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao fazer login' });
  }
});

app.get('/api/questoes', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM questoes ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar questões' });
  }
});

// ROTAS DE ADMIN - Adicionar questão
app.post('/api/questoes', authenticateToken, authenticateEditor, async (req, res) => {
  try {
    const { enunciado, alternativas, correta, explicacao, materia, concurso, ano, dificuldade, carreira } = req.body;
    
    const result = await pool.query(
      'INSERT INTO questoes (enunciado, alternativas, correta, explicacao, materia, concurso, ano, dificuldade, carreira) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *',
      [enunciado, JSON.stringify(alternativas), correta, explicacao, materia, concurso, ano, dificuldade, carreira]
    );
    
    res.json({ success: true, questao: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao adicionar questão' });
  }
});

// ROTAS DE ADMIN - Editar questão
app.put('/api/questoes/:id', authenticateToken, authenticateEditor, async (req, res) => {
  try {
    const { id } = req.params;
    const { enunciado, alternativas, correta, explicacao, materia, concurso, ano, dificuldade, carreira } = req.body;
    
    const result = await pool.query(
      'UPDATE questoes SET enunciado = $1, alternativas = $2, correta = $3, explicacao = $4, materia = $5, concurso = $6, ano = $7, dificuldade = $8, carreira = $9 WHERE id = $10 RETURNING *',
      [enunciado, JSON.stringify(alternativas), correta, explicacao, materia, concurso, ano, dificuldade, carreira, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Questão não encontrada' });
    }
    
    res.json({ success: true, questao: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao editar questão' });
  }
});

// ROTAS DE ADMIN - Deletar questão
app.delete('/api/questoes/:id', authenticateToken, authenticateEditor, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Primeiro remove as respostas associadas
    await pool.query('DELETE FROM respostas_usuarios WHERE questao_id = $1', [id]);
    
    // Depois remove a questão
    const result = await pool.query('DELETE FROM questoes WHERE id = $1 RETURNING id', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Questão não encontrada' });
    }
    
    res.json({ success: true, message: 'Questão removida com sucesso' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao remover questão' });
  }
});

app.post('/api/respostas', authenticateToken, async (req, res) => {
  try {
    const { questao_id, resposta_usuario, acertou } = req.body;
    const usuario_id = req.user.id;
    const existing = await pool.query('SELECT * FROM respostas_usuarios WHERE usuario_id = $1 AND questao_id = $2', [usuario_id, questao_id]);
    if (existing.rows.length > 0) {
      await pool.query('UPDATE respostas_usuarios SET resposta_usuario = $1, acertou = $2, respondido_em = NOW() WHERE usuario_id = $3 AND questao_id = $4', [resposta_usuario, acertou, usuario_id, questao_id]);
    } else {
      await pool.query('INSERT INTO respostas_usuarios (usuario_id, questao_id, resposta_usuario, acertou) VALUES ($1, $2, $3, $4)', [usuario_id, questao_id, resposta_usuario, acertou]);
    }
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao salvar resposta' });
  }
});

app.get('/api/respostas', authenticateToken, async (req, res) => {
  try {
    const usuario_id = req.user.id;
    const result = await pool.query('SELECT * FROM respostas_usuarios WHERE usuario_id = $1', [usuario_id]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar respostas' });
  }
});

app.delete('/api/respostas/reset', authenticateToken, async (req, res) => {
  try {
    const usuario_id = req.user.id;
    await pool.query('DELETE FROM respostas_usuarios WHERE usuario_id = $1', [usuario_id]);
    res.json({ success: true, message: 'Progresso resetado com sucesso' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao resetar progresso' });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'Backend funcionando!' });
});

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log('🚀 Backend rodando em http://localhost:' + PORT);
});

setInterval(() => {}, 1000);

process.on('SIGTERM', () => {
  console.log('SIGTERM recebido, fechando servidor...');
  server.close(() => {
    console.log('Servidor fechado');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT recebido, fechando servidor...');
  server.close(() => {
    console.log('Servidor fechado');
    process.exit(0);
  });
});