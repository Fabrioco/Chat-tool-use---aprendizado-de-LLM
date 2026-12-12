import { PrismaClient } from '@prisma/client';

// Permite rodar o seed direto com `node prisma/seed.js`.
try {
  process.loadEnvFile();
} catch {
  // Em produção, as variáveis já vêm do ambiente.
}

const prisma = new PrismaClient();

const pedidos = [
  { cliente: 'Ana Souza', status: 'em preparo', total: 89.9, createdAt: new Date('2026-12-01T11:30:00-03:00') },
  { cliente: 'Bruno Lima', status: 'entregue', total: 45.5, createdAt: new Date('2026-12-02T19:10:00-03:00') },
  { cliente: 'Carla Mendes', status: 'cancelado', total: 120.0, createdAt: new Date('2026-12-03T08:45:00-03:00') },
  { cliente: 'Diego Ferreira', status: 'em preparo', total: 32.75, createdAt: new Date('2026-12-04T12:05:00-03:00') },
  { cliente: 'Elisa Rocha', status: 'entregue', total: 210.4, createdAt: new Date('2026-12-05T20:25:00-03:00') },
  { cliente: 'Felipe Castro', status: 'cancelado', total: 15.99, createdAt: new Date('2026-12-06T10:15:00-03:00') },
  { cliente: 'Gabriela Nunes', status: 'entregue', total: 78.3, createdAt: new Date('2026-12-07T18:40:00-03:00') },
  { cliente: 'Henrique Alves', status: 'em preparo', total: 56.0, createdAt: new Date('2026-12-08T13:55:00-03:00') },
  { cliente: 'Isabela Martins', status: 'cancelado', total: 99.9, createdAt: new Date('2026-12-09T09:20:00-03:00') },
  { cliente: 'João Pereira', status: 'entregue', total: 150.25, createdAt: new Date('2026-12-10T21:05:00-03:00') },
];

async function main() {
  await prisma.pedido.deleteMany();
  const { count } = await prisma.pedido.createMany({ data: pedidos });
  console.log(`Seed concluído: ${count} pedidos inseridos.`);
}

main()
  .catch((error) => {
    console.error('Falha no seed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
