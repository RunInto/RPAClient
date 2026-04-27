import { nanoid } from 'nanoid';

import { FlowNodeRegistry } from '../../typings';
import iconValidation from '../../assets/icon-validation.svg';
import { formMeta } from './form-meta';
import { WorkflowNodeType } from '../constants';

let index = 0;

export const ValidationNodeRegistry: FlowNodeRegistry = {
  type: WorkflowNodeType.Validation,
  info: {
    icon: iconValidation,
    description: '对输入字段进行校验，支持多组校验项，支持 SpEL 表达式与系统通用函数',
  },
  meta: {
    size: {
      width: 420,
      height: 280,
    },
  },
  formMeta,
  onAdd() {
    return {
      id: `validation_${nanoid(5)}`,
      type: 'validation',
      data: {
        title: `校验_${++index}`,
        validations: [
          {
            name: '',
            expression: '',
          },
        ],
        outputs: {
          type: 'object',
          properties: {
            pass: {
              type: 'boolean',
              default: true,
            },
          },
        },
      },
    };
  },
};
