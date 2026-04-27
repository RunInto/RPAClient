import { FormMeta, FormRenderProps } from '@flowgram.ai/free-layout-editor';
import { createInferAssignPlugin, DisplayOutputs } from '@flowgram.ai/form-materials';

import { FormHeader, FormContent } from '../../form-components';
import { VariableNodeJSON } from './types';
import { defaultFormMeta } from '../default-form-meta';
import { useIsSidebar, useNodeRenderContext } from '../../hooks';
import { VariableAssignRows } from './variable-assign-rows';

const FormRender = ({ form }: FormRenderProps<VariableNodeJSON>) => {
  const isSidebar = useIsSidebar();
  const { readonly } = useNodeRenderContext();

  return (
    <>
      <FormHeader />
      <FormContent>
        {isSidebar ? <VariableAssignRows readonly={readonly} /> : <DisplayOutputs displayFromScope />}
      </FormContent>
    </>
  );
};

export { FormRender };

export const formMeta: FormMeta = {
  render: (props) => <FormRender {...props} />,
  effect: defaultFormMeta.effect,
  plugins: [
    createInferAssignPlugin({
      assignKey: 'assign',
      outputKey: 'outputs',
    }),
  ],
};
