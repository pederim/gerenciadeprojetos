
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

function ph(s){ return bcrypt.hashSync(s, 10) }

async function main() {
  // Clean up order due to FKs
  await prisma.favorite.deleteMany();
  await prisma.answer.deleteMany();
  await prisma.attempt.deleteMany();
  await prisma.quizAssignment.deleteMany();
  await prisma.question.deleteMany();
  await prisma.quiz.deleteMany();
  await prisma.user.deleteMany();
  await prisma.class.deleteMany();

  const admin = await prisma.user.create({
    data: { name:'Admin', email:'admin@quiz.com', passwordHash: ph('admin123'), role:'ADMIN', cpf:'00000000000', phone:'0000-0000' }
  });
  const prof = await prisma.user.create({
    data: { name:'Prof. Ana', email:'prof@quiz.com', passwordHash: ph('prof123'), role:'PROFESSOR', cpf:'11111111111' }
  });
  const turmaA = await prisma.class.create({ data: { name:'Turma A', code:'A-2025' } });
  const aluno = await prisma.user.create({
    data: { name:'Aluno João', email:'aluno@quiz.com', passwordHash: ph('aluno123'), role:'STUDENT', cpf:'22222222222', classId: turmaA.id }
  });

  // sample quiz
  const quiz = await prisma.quiz.create({
    data: {
      title: 'Introdução à Computação',
      category: 'Tecnologia',
      status: 'PUBLICADO',
      professorId: prof.id,
      questions: {
        create: [
          { prompt:'JavaScript é tipado dinamicamente?', type:'TRUE_FALSE', correct:'true' },
          { prompt:'Qual a sigla do banco de dados relacional embarcado?', type:'MULTIPLE',
            options: JSON.stringify([{id:'A', text:'NoSQL'}, {id:'B', text:'SQLite'}, {id:'C', text:'CSV'}, {id:'D', text:'XML'}]),
            correct:'B'
          }
        ]
      }
    }
  });

  await prisma.quizAssignment.create({ data: { quizId: quiz.id, classId: turmaA.id } });

  console.log('Seed concluído.');
}

main().catch(e => { console.error(e); process.exit(1); })
  .finally(async ()=> { await prisma.$disconnect(); });
