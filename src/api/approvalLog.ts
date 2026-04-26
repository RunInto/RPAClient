import { get } from './request';

export interface ApprovalLog {
  id: string;
  approFlag: string;
  approTime: string;
  arrpoHash: string;
  billstatus: string;
  code: string;
  createTime: string;
  dataId: string;
  formCode: string;
  inspDetai: string;
  nodeCode: string;
  processinstance: string;
  procSumma: string;
  regulaRuleId: string;
  version: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

export interface ApprovalLogQuery {
  page?: number;
  size?: number;
  dataId?: string;
  approFlag?: string;
}

export const approvalLogApi = {
  list: (params?: ApprovalLogQuery) =>
    get<PageResponse<ApprovalLog>>('/approval-log/list', { params }),
};
