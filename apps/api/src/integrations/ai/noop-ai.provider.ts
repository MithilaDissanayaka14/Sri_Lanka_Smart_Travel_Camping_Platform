import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AppEnv } from '@/config/env.schema';
import type {
  AiProvider,
  TripSuggestionInput,
  TripSuggestionOutput,
} from '@/integrations/ai/ai.interface';

@Injectable()
export class NoopAiProvider implements AiProvider {
  private readonly apiKey?: string;

  constructor(private readonly configService: ConfigService<AppEnv, true>) {
    this.apiKey = this.configService.get('AI_PROVIDER_API_KEY', { infer: true });
  }

  public isConfigured(): boolean {
    return Boolean(this.apiKey);
  }

  public async generateTripSuggestion(_input: TripSuggestionInput): Promise<TripSuggestionOutput> {
    throw new ServiceUnavailableException(
      'AI provider adapter has not been selected or configured yet.',
    );
  }
}
