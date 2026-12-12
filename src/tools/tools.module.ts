import { Module } from '@nestjs/common';
import { PedidosModule } from '../pedidos/pedidos.module.js';
import { ToolsService } from './tools.service.js';

@Module({
  imports: [PedidosModule],
  providers: [ToolsService],
  exports: [ToolsService],
})
export class ToolsModule {}
