import { request } from '../../../shared/api/http';
import type { Answer, Insights, Rival } from '../types';

export const askRules = (token: string, question: string) => request<Answer>('/coach/ask', token, { question });
export const loadInsights = (token: string) => request<Insights>('/coach/insights', token);
export const loadRival = (token: string) => request<Rival>('/rival', token);
