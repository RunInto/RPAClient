import { get, post } from './request';
import type { SpelFunction } from '../types';

export interface SpelFunctionRequest {
  code: string;
  name: string;
  category: string;
  descr: string;
  ruleExpre: string;
}

export interface SpelFunctionUpdateRequest extends SpelFunctionRequest {
  id: string;
}

export const spelFunctionApi = {
  list: () => get<SpelFunction[]>('/spel-functions/list'),

  add: (data: SpelFunctionRequest) => post<SpelFunction>('/spel-functions/add', data),

  update: (data: SpelFunctionUpdateRequest) => post<SpelFunction>('/spel-functions/update', data),

  delete: (id: string) => post<void>(`/spel-functions/delete/${id}`),
};
