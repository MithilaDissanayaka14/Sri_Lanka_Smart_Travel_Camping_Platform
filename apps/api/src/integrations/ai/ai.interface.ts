import type { SupportedLanguage } from '@sl-travel/shared-types';

export const AI_PROVIDER_TOKEN = Symbol('AI_PROVIDER_TOKEN');

export interface TripSuggestionInput {
  days: number;
  interests: string[];
  budgetLkr?: number;
  language: SupportedLanguage;
}

export interface TripSuggestionOutput {
  summary: string;
  highlights: string[];
}

export interface AiProvider {
  isConfigured(): boolean;
  generateTripSuggestion(input: TripSuggestionInput): Promise<TripSuggestionOutput>;
}
