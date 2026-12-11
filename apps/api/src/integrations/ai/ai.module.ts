import { Module } from '@nestjs/common';
import { AI_PROVIDER_TOKEN } from '@/integrations/ai/ai.interface';
import { NoopAiProvider } from '@/integrations/ai/noop-ai.provider';

@Module({
  providers: [
    NoopAiProvider,
    {
      provide: AI_PROVIDER_TOKEN,
      useExisting: NoopAiProvider,
    },
  ],
  exports: [AI_PROVIDER_TOKEN],
})
export class AiModule {}
