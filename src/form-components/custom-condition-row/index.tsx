import { useMemo, useState, useCallback } from 'react';
import type { TreeNodeData } from '@douyinfe/semi-ui/lib/es/tree';
import { AutoComplete, Select, Input, Space } from '@douyinfe/semi-ui';
import { useVariableTree, ConditionRowValueType } from '@flowgram.ai/form-materials';

function flattenVariableTree(
  treeData: TreeNodeData[],
): { value: string; label: string }[] {
  const result: { value: string; label: string }[] = [];

  function walk(nodes: TreeNodeData[], parentPath: string[]) {
    for (const node of nodes) {
      const key = String(node.value ?? node.key ?? '');
      const currentPath = [...parentPath, key];
      if (node.children && node.children.length > 0) {
        walk(node.children, currentPath);
      } else {
        const label = currentPath.join('.');
        result.push({ value: label, label });
      }
    }
  }

  walk(treeData, []);
  return result;
}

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
  const [searchInput, setSearchInput] = useState('');

  const flatOptions = useMemo(() => flattenVariableTree(treeData), [treeData]);

  const currentLeftPath =
    value?.left?.type === 'ref' && Array.isArray(value.left.content)
      ? value.left.content.join('.')
      : '';
  const currentOperator = value?.operator || 'eq';
  const currentRightValue =
    value?.right?.type === 'constant' ? String(value.right.content ?? '') : '';

  const filteredOptions = useMemo(() => {
    if (!searchInput) return flatOptions;
    const lower = searchInput.toLowerCase();
    const filtered = flatOptions.filter((opt) =>
      opt.label.toLowerCase().includes(lower),
    );
    const hasExactMatch = filtered.some((opt) => opt.value === searchInput);
    if (!hasExactMatch && searchInput.trim()) {
      filtered.push({
        value: searchInput,
        label: `自定义: ${searchInput}`,
      });
    }
    return filtered;
  }, [searchInput, flatOptions]);

  const handleLeftChange = useCallback(
    (newValue: string | number) => {
      const pathStr = String(newValue);
      setSearchInput('');
      const contentArray = pathStr ? pathStr.split('.') : [];
      onChange({
        left: { type: 'ref' as const, content: contentArray },
        operator: currentOperator,
        right: value?.right,
      });
    },
    [currentOperator, value?.right, onChange],
  );

  const handleLeftSearch = useCallback((inputValue: string) => {
    setSearchInput(inputValue);
  }, []);

  const handleOperatorChange = useCallback(
    (op: string | number | boolean | any[] | Record<string, any>) => {
      onChange({
        left: value?.left,
        operator: op as string,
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
      <AutoComplete
        data={filteredOptions}
        value={currentLeftPath}
        placeholder="选择变量或输入自定义字段"
        style={{ flex: 1, minWidth: 100, overflow: 'hidden' }}
        disabled={readonly}
        onSearch={handleLeftSearch}
        onChange={handleLeftChange}
      />
      <Select
        value={currentOperator}
        style={{ width: 120 }}
        disabled={readonly}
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
        style={{ flex: 1, minWidth: 60 }}
        disabled={readonly}
        placeholder="输入值"
        onChange={handleRightChange}
      />
    </Space>
  );
}
