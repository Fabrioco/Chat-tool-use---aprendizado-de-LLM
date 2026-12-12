import { Injectable } from '@nestjs/common';
import type { Pedido, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class PedidosService {
  constructor(private readonly prisma: PrismaService) {}

  buscarPorId(id: number): Promise<Pedido | null> {
    return this.prisma.pedido.findUnique({ where: { id } });
  }

  listar(status?: string): Promise<Pedido[]> {
    const where: Prisma.PedidoWhereInput | undefined = status ? { status } : undefined;

    return this.prisma.pedido.findMany({
      where,
      orderBy: { id: 'asc' },
    });
  }
}
