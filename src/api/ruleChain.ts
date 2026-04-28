import { get, post, del } from './request';
import type {
  RuleChainConfig,
  GraphData,
  ValidationResult,
  RuleResponse,
  SaveRuleChainRequest
} from '../types';

const BASE = '/rule-chains';

export const ruleChainApi = {
  // ── 查询 ──────────────────────────────────

  list: (status?: string) =>
    get<RuleChainConfig[]>(`${BASE}/list${status ? `?status=${status}` : ''}`),

  get: (id: string) =>
    get<RuleChainConfig>(`${BASE}/${id}`),

  getByCode: (chainCode: string) =>
    get<RuleChainConfig>(`${BASE}/code/${chainCode}`),

  getAvailableChains: () =>
    get<Record<string, string>>(`${BASE}/chains`),

  // ── 生命周期 ──────────────────────────────

  save: (data: SaveRuleChainRequest) =>
    post<RuleChainConfig>(`${BASE}/save`, data),

  publish: (id: string) =>
    post<RuleChainConfig>(`${BASE}/${id}/publish`),

  unpublish: (id: string) =>
    post<RuleChainConfig>(`${BASE}/${id}/unpublish`),

  archive: (id: string) =>
    post<RuleChainConfig>(`${BASE}/${id}/archive`),

  delete: (id: string) =>
    del<string>(`${BASE}/${id}`),

  // ── 校验/预览 ─────────────────────────────

  preview: (graphData: GraphData) =>
    post<string>(`${BASE}/preview`, graphData),

  validate: (graphData: GraphData) =>
    post<ValidationResult>(`${BASE}/validate`, graphData),

  // ── 运行时 ────────────────────────────────

  execute: (chainName: string, data: Record<string, unknown>) =>
    post<RuleResponse>(`${BASE}/execute`, { chainName, data }),

  test: (chainName: string, data: Record<string, unknown>) =>
    post<RuleResponse>(`${BASE}/test`, { chainName, data }),
};

export type { RuleChainConfig, GraphData, GraphNode, GraphEdge, SaveRuleChainRequest, ValidationResult, RuleResponse } from '../types';
