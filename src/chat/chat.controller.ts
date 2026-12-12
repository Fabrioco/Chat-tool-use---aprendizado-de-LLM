import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  Post,
} from '@nestjs/common';
import { AiService } from '../ai/ai.service.js';
import { CHAT_PAGE } from './chat.page.js';

interface ChatBody {
  mensagem?: unknown;
}

const MAX_CARACTERES = 2000;

@Controller('chat')
export class ChatController {
  constructor(private readonly aiService: AiService) {}

  // Página de teste mobile-first. O POST abaixo é o endpoint real do roteiro.
  @Get()
  @Header('Content-Type', 'text/html; charset=utf-8')
  pagina(): string {
    return CHAT_PAGE;
  }

  @Post()
  @HttpCode(200)
  async conversar(@Body() body: ChatBody) {
    const mensagem =
      typeof body?.mensagem === 'string' ? body.mensagem.trim() : '';

    if (!mensagem) {
      throw new BadRequestException(
        'O campo "mensagem" é obrigatório e não pode ser vazio.',
      );
    }

    if (mensagem.length > MAX_CARACTERES) {
      throw new BadRequestException(
        `A mensagem deve ter no máximo ${MAX_CARACTERES} caracteres.`,
      );
    }

    const resposta = await this.aiService.responder(mensagem);

    return { resposta };
  }
}
