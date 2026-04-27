import { useCallback } from 'react';
import type { TreeNodeData } from '@douyinfe/semi-ui/lib/es/tree';
import { Select, Input, Space, TreeSelect, IconButton } from '@douyinfe/semi-ui';
import { IconSetting } from '@douyinfe/semi-icons';
import { useVariableTree, ConditionRowValueType } from '@flowgram.ai/form-materials';

interface CustomConditionRowProps {
  value?: ConditionRowValueType;
  onChange: (value?: ConditionRowValueType) => void;
  style?: React.CSSProperties;
  readonly?: boolean;
}

const OPERATORS = [
  { value: 'eq', label: '==' },
  { value: 'neq', label: '!=' },
  { value: 'gt', label: '>' },
  { value: 'gte', label: '>=' },
  { value: 'lt', label: '<' },
  { value: 'lte', label: '<=' },
  { value: 'contains', label: 'contains' },
  { value: 'not_contains', label: 'not contains' },
  { value: 'is_empty', label: 'is empty' },
  { value: 'is_not_empty', label: 'is not empty' },
  { value: 'in', label: 'in' },
  { value: 'nin', label: 'not in' },
];

export function CustomConditionRow({
  value,
  onChange,
  style,
  readonly,
}: CustomConditionRowProps) {
  const treeData = useVariableTree({});

  const currentLeftPath =
    value?.left?.type === 'ref' && Array.isArray(value.left.content)
      ? value.left.content.join('.')
      : '';
  const currentOperator = value?.operator || 'eq';
  const currentRightValue =
    value?.right?.type === 'constant' ? String(value.right.content ?? '') : '';

  const handleRefChange = useCallback(
    (content: string[]) => {
      onChange({
        left: { type: 'ref' as const, content },
        operator: currentOperator,
        right: value?.right,
      });
    },
    [currentOperator, value?.right, onChange],
  );

  const handleInputChange = useCallback(
    (newValue: string) => {
      const contentArray = newValue ? newValue.split('.') : [];
      handleRefChange(contentArray);
    },
    [handleRefChange],
  );

  const handleTreeSelectChange = useCallback(
    (_value: unknown, node: TreeNodeData & { keyPath?: string[] }) => {
      if (node?.keyPath && Array.isArray(node.keyPath)) {
        handleRefChange([...node.keyPath]);
      }
    },
    [handleRefChange],
  );

  const handleOperatorChange = useCallback(
    (op: unknown) => {
      if (op === undefined || op === null) return;
      onChange({
        left: value?.left,
        operator: String(op),
        right: value?.right,
      });
    },
    [value?.left, value?.right, onChange],
  );

  const handleRightChange = useCallback(
    (newValue: string) => {
      onChange({
        left: value?.left,
        operator: currentOperator,
        right: { type: 'constant' as const, content: newValue },
      });
    },
    [value?.left, currentOperator, onChange],
  );

  return (
    <Space align="center" style={{ width: '100%', ...style }}>
      <Input
        value={currentLeftPath}
        placeholder="选择变量或输入自定义字段"
        style={{ flex: 1, minWidth: 60, overflow: 'hidden' }}
        disabled={readonly}
        onChange={handleInputChange}
      />
      <TreeSelect
        treeData={treeData}
        value={currentLeftPath}
        disabled={readonly}
        dropdownMatchSelectWidth={false}
        dropdownStyle={{ minWidth: 120 }}
        size="small"
        filterTreeNode
        onChange={handleTreeSelectChange}
        triggerRender={() => (
          <IconButton
            disabled={readonly}
            size="small"
            theme="borderless"
            icon={<IconSetting size="small" />}
          />
        )}
        showClear={false}
        placeholder="选择变量"
      />
      <Select
        value={currentOperator}
        style={{ width: 120 }}
        disabled={readonly}
        dropdownMatchSelectWidth={false}
        dropdownStyle={{ minWidth: 120 }}
        onChange={handleOperatorChange}
      >
        {OPERATORS.map((op) => (
          <Select.Option key={op.value} value={op.value}>
            {op.label}
          </Select.Option>
        ))}
      </Select>
      <Input
        value={currentRightValue}
        style={{ flex: 1, minWidth: 40 }}
        disabled={readonly}
        placeholder="输入值"
        onChange={handleRightChange}
      />
    </Space>
  );
}
