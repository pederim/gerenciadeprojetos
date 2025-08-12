
# Quiz Administration (Web + API)

Projeto pronto para rodar em Windows, com backend Node/Express + Prisma/SQLite e frontend React + Vite + Tailwind v4.

## Requisitos
- Node.js 18+ (recomendado 20.x)
- NPM

## Como rodar

### 1) Backend (API)
```powershell
cd server
npm install
npm run setup    # cria dev.db e roda o seed
npm run dev      # http://localhost:4000
```

### 2) Frontend (Web)
Em outro terminal:
```powershell
cd web
npm install
npm run dev      # http://localhost:5173
```

### 3) Logins de teste
- admin@quiz.com / admin123
- prof@quiz.com / prof123
- aluno@quiz.com / aluno123

## Observações
- O backend aceita `password` **ou** `senha` no login.
- A área do Admin/Professor usa as rotas: `/api/quizzes`, `/api/classes`, `/api/assignments`, `/api/reports/quiz/:id`.
- A área do Aluno usa: `/api/my/quizzes`, `/api/quizzes/:id`, `/api/quizzes/:id/submit`, `/api/favorites`, `/api/history`.
- Limite de favoritos configurado por `FAVORITES_LIMIT` (padrão 20).
