import { get, post } from './request';

export interface SwitchStatus {
  autoApproval: SwitchItem;
  idempotency: SwitchItem;
}

export interface SwitchItem {
  code: string;
  name: string;
  enabled: boolean;
  value: string;
  description?: string;
}

export const settingsApi = {
  getSwitchStatus: () => get<SwitchStatus>('/switch/status'),

  getAutoApprovalSwitch: () => get<SwitchItem>('/switch/auto-approval'),

  setAutoApprovalSwitch: (enabled: boolean) =>
    post<SwitchItem>('/switch/auto-approval', null, { params: { enabled } }),

  toggleAutoApprovalSwitch: () => post<SwitchItem>('/switch/auto-approval/toggle'),

  getIdempotencySwitch: () => get<SwitchItem>('/switch/idempotency'),

  setIdempotencySwitch: (enabled: boolean) =>
    post<SwitchItem>('/switch/idempotency', null, { params: { enabled } }),

  toggleIdempotencySwitch: () => post<SwitchItem>('/switch/idempotency/toggle'),

  cleanExpiredLocks: () => post<{ cleanedCount: number; message: string }>('/switch/idempotency/clean'),
};
