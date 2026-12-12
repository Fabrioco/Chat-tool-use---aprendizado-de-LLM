import { Injectable } from '@nestjs/common';
import type { Pedido } from '@prisma/client';
import { PedidosService } from '../pedidos/pedidos.service.js';

type ToolInput = Record<string, unknown>;
type ToolResult = Record<string, unknown>;

const STATUS_VALIDOS = ['em preparo', 'entregue', 'cancelado'];

@Injectable()
export class ToolsService {
  constructor(private readonly pedidosService: PedidosService) {}

  async executar(nome: string, input: ToolInput): Promise<ToolResult> {
    switch (nome) {
      case 'buscar_pedido':
        return this.buscarPedido(input);
      case 'listar_pedidos':
        return this.listarPedidos(input);
      default:
        return { erro: `Tool desconhecida: ${nome}` };
    }
  }

  private async buscarPedido(input: ToolInput): Promise<ToolResult> {
    const id = Number(input.id);

    if (!Number.isInteger(id) || id <= 0) {
      return { erro: 'O parâmetro "id" deve ser um número inteiro positivo.' };
    }

    const pedido = await this.pedidosService.buscarPorId(id);

    if (!pedido) {
      return { erro: `Pedido ${id} não encontrado.` };
    }

    return { pedido: this.serializarPedido(pedido) };
  }

  private async listarPedidos(input: ToolInput): Promise<ToolResult> {
    const status =
      typeof input.status === 'string' && input.status.trim()
        ? input.status.trim()
        : undefined;

    if (status && !STATUS_VALIDOS.includes(status)) {
      return {
        erro: `Status inválido: "${status}". Use: ${STATUS_VALIDOS.join(', ')}.`,
      };
    }

    const pedidos = await this.pedidosService.listar(status);

    return {
      total: pedidos.length,
      pedidos: pedidos.map((pedido) => this.serializarPedido(pedido)),
    };
  }

  private serializarPedido(pedido: Pedido) {
    return {
      id: pedido.id,
      cliente: pedido.cliente,
      status: pedido.status,
      total: pedido.total.toNumber(),
      createdAt: pedido.createdAt.toISOString(),
    };
  }
}
