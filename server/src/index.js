
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

const prisma = new PrismaClient();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';
const FAVORITES_LIMIT = Number(process.env.FAVORITES_LIMIT || 20);

// Helpers
function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role, classId: user.classId || null },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Token ausente' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Token inválido' });
  }
}

function only(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Sem permissão' });
    }
    next();
  };
}

// Auth (accept password or senha)
app.post('/api/auth/login', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String((req.body?.password ?? req.body?.senha) || '');
    if (!email || !password) return res.status(400).json({ error: 'Credenciais inválidas' });
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(400).json({ error: 'Credenciais inválidas' });
    const ok = bcrypt.compareSync(password, user.passwordHash);
    if (!ok) return res.status(400).json({ error: 'Credenciais inválidas' });
    const token = signToken(user);
    res.json({ token, user: { id: user.id, name: user.name, role: user.role, email: user.email } });
  } catch (e) {
    console.error('LOGIN error', e);
    res.status(500).json({ error: 'Erro interno' });
  }
});

// Admin create user
app.post('/api/users', auth, only('ADMIN'), async (req, res) => {
  const { name, email, password, role, classCode } = req.body;
  const data = {
    name,
    email: String(email || '').trim().toLowerCase(),
    passwordHash: bcrypt.hashSync(password || '123456', 10),
    role
  };
  if (role === 'STUDENT' && classCode) {
    const turma = await prisma.class.findUnique({ where: { code: classCode } });
    if (turma) data.classId = turma.id;
  }
  try {
    const created = await prisma.user.create({ data });
    res.json(created);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// Classes
app.post('/api/classes', auth, only('ADMIN','PROFESSOR'), async (req, res) => {
  const { name, code } = req.body;
  try {
    const c = await prisma.class.create({ data: { name, code } });
    res.json(c);
  } catch (e) { res.status(400).json({ error: e.message }); }
});
app.get('/api/classes', auth, only('ADMIN','PROFESSOR'), async (req, res) => {
  const list = await prisma.class.findMany({ include: { students: true } });
  res.json(list);
});

// Quizzes (prof/admin)
app.post('/api/quizzes', auth, only('PROFESSOR','ADMIN'), async (req, res) => {
  const { title, category, status = 'RASCUNHO', questions = [] } = req.body;
  const professorId = req.user.role === 'PROFESSOR' ? req.user.id : (req.body.professorId ?? req.user.id);
  try {
    const quiz = await prisma.quiz.create({
      data: {
        title, category, status,
        professorId,
        questions: {
          create: questions.map(q => ({
            prompt: q.prompt,
            type: q.type,
            options: q.options ? JSON.stringify(q.options) : null,
            correct: q.type !== 'ESSAY' ? q.correct : null
          }))
        }
      },
      include: { questions: true }
    });
    res.json(quiz);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

app.get('/api/quizzes', auth, async (req, res) => {
  const quizzes = await prisma.quiz.findMany({
    include: { questions: true, assignments: true }
  });
  const parsed = quizzes.map(q => ({
    ...q,
    questions: q.questions.map(qq => ({ ...qq, options: qq.options ? JSON.parse(qq.options) : null }))
  }));
  res.json(parsed);
});

app.get('/api/quizzes/:id', auth, async (req, res) => {
  const raw = req.params.id;
  const id = Number(raw);
  if (!raw || Number.isNaN(id) || !Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Parâmetro id inválido' });
  }
  const quiz = await prisma.quiz.findUnique({
    where: { id },
    include: { questions: true }
  });
  if (!quiz) return res.status(404).json({ error: 'Quiz não encontrado' });
  const parsed = {
    ...quiz,
    questions: quiz.questions.map(q => ({ ...q, options: q.options ? JSON.parse(q.options) : null }))
  };
  res.json(parsed);
});

app.delete('/api/quizzes/:id', auth, only('PROFESSOR','ADMIN'), async (req, res) => {
  const id = Number(req.params.id);
  try {
    await prisma.quiz.delete({ where: { id } });
    res.json({ ok: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// Assignments
app.post('/api/assignments', auth, only('PROFESSOR','ADMIN'), async (req, res) => {
  const { quizId, classId } = req.body;
  try {
    const a = await prisma.quizAssignment.create({ data: { quizId, classId } });
    res.json(a);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// Student: list my quizzes
app.get('/api/my/quizzes', auth, only('STUDENT'), async (req, res) => {
  const classId = req.user.classId;
  if (!classId) return res.json([]);
  const assignments = await prisma.quizAssignment.findMany({
    where: { classId },
    include: { quiz: { include: { questions: true } } }
  });
  const result = [];
  for (const a of assignments) {
    const attempt = await prisma.attempt.findUnique({
      where: { studentId_quizId: { studentId: req.user.id, quizId: a.quizId } }
    });
    result.push({
      ...a.quiz,
      questions: a.quiz.questions.map(q=>({...q, options: q.options?JSON.parse(q.options):null})),
      alreadyAttempted: !!attempt
    });
  }
  res.json(result);
});

// Student: submit attempt
app.post('/api/quizzes/:id/submit', auth, only('STUDENT'), async (req, res) => {
  const quizId = Number(req.params.id);
  const { answers } = req.body; // [{questionId, answerText}]
  const assign = await prisma.quizAssignment.findFirst({
    where: { quizId, classId: req.user.classId || -1 }
  });
  if (!assign) return res.status(403).json({ error: 'Quiz não atribuído à sua turma' });
  try {
    const attempt = await prisma.attempt.create({
      data: { studentId: req.user.id, quizId }
    });
    const questions = await prisma.question.findMany({ where: { quizId } });
    let correctCount = 0;
    for (const item of (answers || [])) {
      const q = questions.find(x => x.id === Number(item.questionId));
      if (!q) continue;
      let isCorrect = null;
      if (q.type === 'MULTIPLE') {
        isCorrect = (String(q.correct || '').toUpperCase() === String(item.answerText || '').toUpperCase());
      } else if (q.type === 'TRUE_FALSE') {
        isCorrect = (String(q.correct).toLowerCase() === String(item.answerText).toLowerCase());
      }
      if (isCorrect === true) correctCount += 1;
      await prisma.answer.create({
        data: { attemptId: attempt.id, questionId: q.id, answerText: String(item.answerText ?? ''), isCorrect }
      });
    }
    const objectiveQuestions = questions.filter(q => q.type !== 'ESSAY').length || 1;
    const score = Number((correctCount / objectiveQuestions * 10).toFixed(2));
    await prisma.attempt.update({ where: { id: attempt.id }, data: { submittedAt: new Date(), score } });
    res.json({ attemptId: attempt.id, score, correctCount, totalObjective: objectiveQuestions });
  } catch (e) {
    if (e.code === 'P2002') return res.status(400).json({ error: 'Você já respondeu este quiz' });
    res.status(400).json({ error: e.message });
  }
});

// Favorites
app.post('/api/quizzes/:id/favorite', auth, only('STUDENT'), async (req, res) => {
  const quizId = Number(req.params.id);
  const count = await prisma.favorite.count({ where: { studentId: req.user.id } });
  if (count >= FAVORITES_LIMIT) return res.status(400).json({ error: 'Limite de favoritos alcançado' });
  try {
    const fav = await prisma.favorite.create({ data: { studentId: req.user.id, quizId } });
    res.json(fav);
  } catch (e) {
    if (e.code === 'P2002') return res.status(400).json({ error: 'Já está nos favoritos' });
    res.status(400).json({ error: e.message });
  }
});
app.get('/api/favorites', auth, only('STUDENT'), async (req, res) => {
  const favs = await prisma.favorite.findMany({ where: { studentId: req.user.id }, include: { quiz: true } });
  res.json(favs.map(f => f.quiz));
});

// History
app.get('/api/history', auth, only('STUDENT'), async (req, res) => {
  const attempts = await prisma.attempt.findMany({ where: { studentId: req.user.id }, include: { quiz: true } });
  res.json(attempts.map(a => ({
    id: a.id, quizId: a.quizId, quizTitle: a.quiz.title,
    startedAt: a.startedAt, submittedAt: a.submittedAt, score: a.score
  })));
});

// Reports
app.get('/api/reports/quiz/:id', auth, only('PROFESSOR','ADMIN'), async (req, res) => {
  const quizId = Number(req.params.id);
  const questions = await prisma.question.findMany({ where: { quizId } });
  const attempts = await prisma.attempt.findMany({ where: { quizId }, include: { answers: true } });
  const byQuestion = {};
  for (const q of questions) byQuestion[q.id] = { prompt: q.prompt, correct: 0, incorrect: 0 };
  for (const a of attempts) {
    for (const ans of a.answers) {
      if (byQuestion[ans.questionId]) {
        if (ans.isCorrect === true) byQuestion[ans.questionId].correct += 1;
        else if (ans.isCorrect === false) byQuestion[ans.questionId].incorrect += 1;
      }
    }
  }
  const avg = attempts.length ? (attempts.reduce((s, a) => s + (a.score || 0), 0) / attempts.length) : 0;
  res.json({ averageScore: Number(avg.toFixed(2)), questions: Object.values(byQuestion) });
});

// root
app.get('/', (req, res) => res.json({ ok: true }));

app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
