# Roteiro: API de Chat com Tool Use (NestJS + Claude)

Projeto de estudo. O objetivo é aprender como um LLM usa tools, não só fazer funcionar.

## Regras para o assistente (OpenCode)

- Siga as etapas **na ordem**. Só avance quando a etapa atual estiver funcionando e eu confirmar.
- Ao terminar cada etapa, marque o checklist com `[x]` neste arquivo.
- Explique cada arquivo criado em 2 ou 3 linhas.
- Não instale dependências além das listadas.
- Se algo não estiver claro, pergunte antes de decidir.
- Ao final de cada etapa, diga como eu testo e o que esperar.

## Stack

NestJS, Prisma, PostgreSQL (Docker só pro banco), `@google/genai`, TypeScript.
Modelo: `gemini-3.5-flash`. Chave em `GEMINI_API_KEY` no `.env`.

> Nota de setup: o ID do modelo é lido de `GEMINI_MODEL` (padrão `gemini-3.5-flash`), para permitir troca sem alterar código. Prisma fixado na versão 6.x para manter o fluxo clássico do roteiro. A IA usa a Interactions API do Gemini; o equivalente a `tool_use`/`tool_result` é `function_call`/`function_result`.

---

## Etapa 1: Setup do projeto

- [x] Criar o projeto NestJS
- [x] `docker-compose.yml` só com o PostgreSQL
- [x] Configurar `.env` e `.env.example` (`DATABASE_URL`, `ANTHROPIC_API_KEY`)
- [x] Instalar e inicializar o Prisma
- [x] Garantir que `.env` está no `.gitignore`

**Teste:** `npm run start:dev` sobe sem erro e o banco conecta.

## Etapa 2: Banco e dados

- [x] Model `Pedido` (id, cliente, status, total, createdAt)
- [x] Rodar a migration
- [x] Seed com 10 pedidos variados (status: `em preparo`, `entregue`, `cancelado`)
- [x] `PrismaService` e `PedidosModule`

**Teste:** conferir os 10 pedidos no banco (Prisma Studio).

## Etapa 3: PedidosService

- [x] `buscarPorId(id)`
- [x] `listar(status?)`
- [x] Sem lógica de IA aqui, só acesso a dados

**Teste:** chamar os métodos via um endpoint temporário e conferir o retorno.

## Etapa 4: ToolsService

- [x] Definir as duas tools no formato da API:
  - `buscar_pedido` (parâmetro: `id`)
  - `listar_pedidos` (parâmetro opcional: `status`)
- [x] Método `executar(nome, input)` que chama o `PedidosService`
- [x] Retornar `{ erro: "..." }` para tool desconhecida ou pedido não encontrado

**Teste:** chamar `executar` direto, sem IA, e ver se retorna os dados certos.

## Etapa 5: AiService (o loop de function calling)

- [x] Instanciar o client do Gemini (`@google/genai`)
- [x] Loop:
  1. Chama o modelo com as tools e o histórico
  2. Se não houver `function_call`, retorna o texto final
  3. Se houver `function_call`, executa cada tool via `ToolsService`
  4. Devolve os `function_result` e repete
- [x] Limite de 5 iterações
- [x] Logar no console cada tool chamada e seus argumentos
- [x] Tratar falha da API com erro claro

**Teste:** rodar o service e ver no log o modelo chamando a function call.

## Etapa 6: Endpoint

- [x] `POST /chat` recebe `{ mensagem }` e retorna `{ resposta }`
- [x] Validar o body (mensagem obrigatória e não vazia)

> Extra: `GET /chat` serve uma página de chat mobile-first para testar as tools pelo navegador.

## Etapa 7: Testes manuais com curl

O assistente deve me dar 3 comandos curl e o que esperar de cada:

1. Pergunta que usa `buscar_pedido`
2. Pergunta que usa `listar_pedidos` com filtro
3. Pergunta que **não** precisa de tool (o modelo responde direto)

## Etapa 8: Fechamento

- [ ] README curto explicando como rodar o projeto
- [ ] Resumo do que cada arquivo faz
- [ ] Lista de ideias para evoluir (histórico de conversa, mais tools, streaming)

---

## Critério de pronto

- `POST /chat` responde corretamente os 3 tipos de pergunta
- O log mostra as tools sendo chamadas
- Eu consigo explicar com minhas palavras o loop de function calling
