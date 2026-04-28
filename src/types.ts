export interface RuleChainConfig {
  id: string;
  chainName: string;
  chainCode: string;
  description: string;
  graphData: string;
  yamlData: string;
  version: number;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  source: string;
  createTime: string;
  updateTime: string;
  createdBy: string;
  updatedBy: string;
  procCode: string;
  procVersion: number;
  formCode: string;
  regulaVer: number;
  regulaStatu: string;
  tableCode: string;
  tableId: string;
  suCode: string;
  beCode: string;
}

export interface GraphData {
  description?: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface GraphNode {
  id: string;
  type?: string;
  data: GraphNodeData;
  position?: { x: number; y: number };
  meta?: {
    position?: { x: number; y: number };
    [key: string]: unknown;
  };
}

export interface GraphNodeData {
  type: 'start' | 'end' | 'variable' | 'rule' | 'condition' | 'branch' | 'llm' | 'http' | 'code' | 'loop' | 'calculator' | 'sql' | 'multi-condition' | 'comment' | 'block-start' | 'block-end' | 'continue' | 'break' | 'group' | 'merge';
  name?: string;
  expression?: string;
  message?: string;
  condition?: string;
  title?: string;
  trueBranch?: GraphNodeData[];
  [key: string]: unknown;
}

export interface GraphEdge {
  id?: string;
  source?: string;
  target?: string;
  sourceNodeID?: string;
  targetNodeID?: string;
  sourcePortID?: string;
  targetPortID?: string;
  label?: string;
}

export interface SaveRuleChainRequest {
  id?: string;
  chainName: string;
  chainCode: string;
  description?: string;
  graphData: {
    nodes: unknown[];
    edges: unknown[];
    globalVariable?: unknown;
  };
  source?: string;
  createdBy?: string;
  procCode?: string;
  procVersion?: number;
  formCode?: string;
  regulaVer?: number;
  regulaStatu?: string;
  tableCode?: string;
  tableId?: string;
  suCode?: string;
  beCode?: string;
}

export interface ValidationResult {
  valid: boolean;
  summary: string;
  errors: string[];
}

export interface RuleResponse {
  success: boolean;
  message: string;
  data?: Record<string, unknown>;
  violations?: string[];
}

export interface SpelFunction {
  id: string;
  category: string;
  code: string;
  name: string;
  descr: string;
  ruleExpre: string;
  createTime: string;
}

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
