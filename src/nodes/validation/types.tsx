/**
 * Field Validation Node - Types
 */

import type { FlowNodeJSON } from '../../typings';

export interface ValidationItem {
  /** 校验项名称，用于后端日志与通知 */
  name: string;
  /** SpEL 校验表达式 */
  expression: string;
}

export interface ValidationNodeJSON extends FlowNodeJSON {
  data: {
    title: string;
    validations: ValidationItem[];
    outputs: {
      type: 'object';
      properties: {
        pass: { type: 'boolean'; default: boolean };
      };
    };
  };
}
