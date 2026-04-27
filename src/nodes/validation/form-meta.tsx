import { FormRenderProps, FormMeta, ValidateTrigger } from '@flowgram.ai/free-layout-editor';
import { autoRenameRefEffect } from '@flowgram.ai/form-materials';

import { FormHeader, FormContent } from '../../form-components';
import { ValidationInputs } from './validation-inputs';
import type { ValidationNodeJSON } from './types';

export const renderForm = ({ form }: FormRenderProps<ValidationNodeJSON>) => (
  <>
    <FormHeader />
    <FormContent>
      <ValidationInputs />
    </FormContent>
  </>
);

export const formMeta: FormMeta<ValidationNodeJSON> = {
  render: renderForm,
  validateTrigger: ValidateTrigger.onChange,
  validate: {
    title: ({ value }: { value: string }) => (value ? undefined : 'Title is required'),
    'validations.*': ({ value }) => {
      const item = value as { name?: string; expression?: string };
      if (!item.name?.trim()) return '校验项名称不能为空';
      if (!item.expression?.trim()) return '校验表达式不能为空';
      return undefined;
    },
  },
  effect: {
    validations: autoRenameRefEffect,
  },
};
