// Script temporário para testar o AiService sem o endpoint /chat.
// Uso: npm run build && node scripts/testar-ai.mjs "Qual é o status do pedido 1?"
import { NestFactory } from '@nestjs/core';
import { AiModule } from '../dist/ai/ai.module.js';
import { AiService } from '../dist/ai/ai.service.js';
import { PrismaModule } from '../dist/prisma/prisma.module.js';

process.loadEnvFile(new URL('../.env', import.meta.url));

// Módulo raiz mínimo: o PrismaModule é @Global(), mas precisa estar
// registrado no contexto raiz para o PrismaService ficar disponível.
const AppContextModule = {
  module: class AppContextModule {},
  imports: [PrismaModule, AiModule],
};

const pergunta =
  process.argv.slice(2).join(' ') || 'Qual é o status do pedido 1?';

const app = await NestFactory.createApplicationContext(AppContextModule, {
  logger: ['log', 'error', 'warn'],
});

try {
  const ai = app.get(AiService);
  console.log(`\nPergunta: ${pergunta}\n`);

  const resposta = await ai.responder(pergunta);
  console.log(`\nResposta:\n${resposta}\n`);
} finally {
  await app.close();
}
