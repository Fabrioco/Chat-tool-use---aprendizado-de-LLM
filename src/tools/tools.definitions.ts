// Declarações no formato da Interactions API do Gemini.
// O modelo recebe essas descrições e devolve passos do tipo `function_call`.
export const tools = [
  {
    type: 'function' as const,
    name: 'buscar_pedido',
    description:
      'Busca um pedido pelo ID e retorna cliente, status, total e data de criação.',
    parameters: {
      type: 'object',
      properties: {
        id: {
          type: 'integer',
          description: 'ID numérico do pedido.',
        },
      },
      required: ['id'],
    },
  },
  {
    type: 'function' as const,
    name: 'listar_pedidos',
    description:
      'Lista pedidos, opcionalmente filtrando pelo status. Se o status não for informado, lista todos.',
    parameters: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: ['em preparo', 'entregue', 'cancelado'],
          description: 'Status usado como filtro.',
        },
      },
    },
  },
];
