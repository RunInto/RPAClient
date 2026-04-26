import { get, post } from './request';
import type {
  RuleChainConfig,
  GraphData,
  ValidationResult,
  RuleResponse,
  SaveRuleChainRequest
} from '../types';

export const ruleChainApi = {
  list: (status?: string) =>
    get<RuleChainConfig[]>(`/rule-chains/list${status ? `?status=${status}` : ''}`),

  get: (chainName: string) =>
    get<RuleChainConfig>(`/rule-chains/get/${chainName}`),

  getByCode: (chainCode: string) =>
    get<RuleChainConfig>(`/rule-chains/code/${chainCode}`),

  save: (data: SaveRuleChainRequest) =>
    post<RuleChainConfig>('/rule-chains/save', data),

  publish: (id: string) =>
    post<RuleChainConfig>(`/rule-chains/publish/${id}`),

  unpublish: (id: string) =>
    post<RuleChainConfig>(`/rule-chains/unpublish/${id}`),

  archive: (id: string) =>
    post<RuleChainConfig>(`/rule-chains/archive/${id}`),

  delete: (id: string) =>
    post<string>(`/rule-chains/delete/${id}`),

  preview: (graphData: GraphData) =>
    post<string>('/rule-chains/preview', graphData),

  validate: (graphData: GraphData) =>
    post<ValidationResult>('/rule-chains/validate', graphData),

  execute: (chainName: string, data: Record<string, unknown>) =>
    post<RuleResponse>('/rule/execute', { chainName, data }),

  test: (chainName: string, data: Record<string, unknown>) =>
    post<RuleResponse>('/rule/test', { chainName, data }),

  getAvailableChains: () =>
    get<Record<string, string>>('/rule/chains'),
};

export type { RuleChainConfig, GraphData, GraphNode, GraphEdge, SaveRuleChainRequest, ValidationResult, RuleResponse } from '../types';
