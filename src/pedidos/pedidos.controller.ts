import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { PedidosService } from './pedidos.service.js';

// Controller temporário para validar a Etapa 3 antes de existir o /chat.
@Controller('pedidos')
export class PedidosController {
  constructor(private readonly pedidosService: PedidosService) {}

  @Get()
  listar(@Query('status') status?: string) {
    return this.pedidosService.listar(status);
  }

  @Get(':id')
  async buscarPorId(@Param('id', ParseIntPipe) id: number) {
    const pedido = await this.pedidosService.buscarPorId(id);

    if (!pedido) {
      throw new NotFoundException(`Pedido ${id} não encontrado.`);
    }

    return pedido;
  }
}
