import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

// Carrega o .env com o recurso nativo do Node (20.12+), sem dependência extra.
try {
  process.loadEnvFile();
} catch {
  // Em produção, as variáveis vêm do próprio ambiente.
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(3000);
}

await bootstrap();
