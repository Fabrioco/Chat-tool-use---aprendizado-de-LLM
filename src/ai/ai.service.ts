import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { GoogleGenAI } from '@google/genai';
import type { GoogleGenAIInteraction, Interactions } from '@google/genai';
import { tools } from '../tools/tools.definitions.js';
import { ToolsService } from '../tools/tools.service.js';

const MAX_ITERACOES = 5;
const MODELO_PADRAO = 'gemini-3.5-flash';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private client?: GoogleGenAI;

  constructor(private readonly toolsService: ToolsService) {}

  async responder(mensagem: string): Promise<string> {
    const client = this.obterClient();
    const model = process.env.GEMINI_MODEL ?? MODELO_PADRAO;

    let input: string | Interactions.FunctionResultStep[] = mensagem;
    let previousInteractionId: string | undefined;

    for (let iteracao = 1; iteracao <= MAX_ITERACOES; iteracao++) {
      const interacao = await this.criarInteracao(
        client,
        model,
        input,
        previousInteractionId,
      );

      const chamadas = interacao.steps.filter(
        (step): step is Interactions.FunctionCallStep =>
          step.type === 'function_call',
      );

      // Equivalente ao "stop_reason !== tool_use" do roteiro original:
      // sem function calls, o modelo terminou e devolveu texto.
      if (chamadas.length === 0) {
        const texto = interacao.output_text?.trim();

        if (!texto) {
          throw new ServiceUnavailableException(
            'O Gemini não retornou texto nem chamadas de tool.',
          );
        }

        return texto;
      }

      this.logger.log(
        `Iteração ${iteracao}: ${chamadas.length} function call(s) recebida(s).`,
      );

      const resultados: Interactions.FunctionResultStep[] = [];

      for (const chamada of chamadas) {
        this.logger.log(
          `Tool chamada: ${chamada.name} | argumentos: ${JSON.stringify(chamada.arguments)}`,
        );

        const resultado = await this.toolsService.executar(
          chamada.name,
          chamada.arguments,
        );

        resultados.push({
          type: 'function_result',
          name: chamada.name,
          call_id: chamada.id,
          result: [{ type: 'text', text: JSON.stringify(resultado) }],
        });
      }

      // Guarda o histórico no servidor e continua a mesma conversa.
      input = resultados;
      previousInteractionId = interacao.id;
    }

    throw new ServiceUnavailableException(
      `Limite de ${MAX_ITERACOES} iterações de function calling atingido.`,
    );
  }

  private async criarInteracao(
    client: GoogleGenAI,
    model: string,
    input: string | Interactions.FunctionResultStep[],
    previousInteractionId?: string,
  ): Promise<GoogleGenAIInteraction> {
    try {
      return await client.interactions.create({
        model,
        input,
        tools,
        store: true,
        ...(previousInteractionId
          ? { previous_interaction_id: previousInteractionId }
          : {}),
      });
    } catch (erro) {
      const detalhe = erro instanceof Error ? erro.message : String(erro);
      this.logger.error(`Falha na API Gemini: ${detalhe}`);
      throw new ServiceUnavailableException(
        `Falha ao chamar a API Gemini: ${detalhe}`,
      );
    }
  }

  private obterClient(): GoogleGenAI {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new ServiceUnavailableException(
        'GEMINI_API_KEY não configurada. Preencha o .env e reinicie a aplicação.',
      );
    }

    this.client ??= new GoogleGenAI({ apiKey });
    return this.client;
  }
}
