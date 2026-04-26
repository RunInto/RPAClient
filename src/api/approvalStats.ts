import { get } from './request';

export interface ApprovalStatsRecord {
  id: string;
  ruleCode: string;
  ruleName: string;
  statDate: string;
  totalCount: number;
  autoApprovedCount: number;
  manualTransferCount: number;
  autoApprovalRate: number;
}

export interface ApprovalStatsResponse {
  records: ApprovalStatsRecord[];
  total: number;
}

export const approvalStatsApi = {
  list: (params?: { startDate?: string; endDate?: string }) =>
    get<ApprovalStatsResponse>('/approval-stats/list', { params }),
};
