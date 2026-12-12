import { Module } from '@nestjs/common';
import { ToolsModule } from '../tools/tools.module.js';
import { AiService } from './ai.service.js';

@Module({
  imports: [ToolsModule],
  providers: [AiService],
  exports: [AiService],
})
export class AiModule {}
