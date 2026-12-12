// Testa o ToolsService direto, sem IA.
// Uso: npm run build && node scripts/testar-tools.mjs
import { PedidosService } from '../dist/pedidos/pedidos.service.js';
import { PrismaService } from '../dist/prisma/prisma.service.js';
import { ToolsService } from '../dist/tools/tools.service.js';

process.loadEnvFile(new URL('../.env', import.meta.url));

const prisma = new PrismaService();
await prisma.$connect();

const tools = new ToolsService(new PedidosService(prisma));

const casos = [
  ['buscar_pedido', { id: 1 }],
  ['buscar_pedido', { id: 999 }],
  ['buscar_pedido', { id: 'abc' }],
  ['listar_pedidos', { status: 'entregue' }],
  ['listar_pedidos', {}],
  ['listar_pedidos', { status: 'invalido' }],
  ['tool_inexistente', {}],
];

try {
  for (const [nome, input] of casos) {
    const resultado = await tools.executar(nome, input);
    console.log(`${nome}(${JSON.stringify(input)}) =>`, JSON.stringify(resultado));
  }
} finally {
  await prisma.$disconnect();
}
