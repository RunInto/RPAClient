import { useEffect, useState, useRef } from 'react';
import { FieldArray } from '@flowgram.ai/free-layout-editor';
import {
  DynamicValueInput,
  VariableSelector,
  BlurInput,
  useVariableTree,
} from '@flowgram.ai/form-materials';
import {
  Button,
  IconButton,
  Popover,
  TreeSelect,
  Typography,
  Tooltip,
} from '@douyinfe/semi-ui';
import { IconPlus, IconMinus, IconCode, IconSetting } from '@douyinfe/semi-icons';

import { spelFunctionApi } from '../../../api/spelFunction';
import type { SpelFunction } from '../../../types';
import { FUNCTION_SIGNATURES } from '../spel-utils';

const { Text } = Typography;

export function VariableAssignRows({ readonly }: { readonly?: boolean }) {
  const treeData = useVariableTree({});
  const [spelFunctions, setSpelFunctions] = useState<SpelFunction[]>([]);
  const [spelVisible, setSpelVisible] = useState(false);
  const [spelRowIdx, setSpelRowIdx] = useState<number | null>(null);
  const spelLoaded = useRef(false);

  useEffect(() => {
    if (spelLoaded.current) return;
    spelLoaded.current = true;
    spelFunctionApi.list().then((res) => {
      if (res.data) setSpelFunctions(res.data);
    }).catch(() => {});
  }, []);

  const getExprContent = (value: any): string => {
    if (value?.right?.type === 'expression') return value.right.content || '';
    // 兼容常量类型中包含 SpEL 表达式的情况
    if (value?.right?.type === 'constant' && typeof value.right.content === 'string') {
      return value.right.content || '';
    }
    return '';
  };

  const insertAtCursor = (current: string, text: string, cursorPos: number | null): string => {
    const pos = cursorPos ?? current.length;
    return current.slice(0, pos) + text + current.slice(pos);
  };

  // Track cursor position in the DynamicValueInput expression area
  const cursorPosRef = useRef<number | null>(null);

  const handleFieldInsert = (onChange: (v: any) => void, current: any, node: { keyPath?: string[] }) => {
    if (node?.keyPath && Array.isArray(node.keyPath)) {
      const prev = getExprContent(current);
      const next = insertAtCursor(prev, node.keyPath.join('.'), cursorPosRef.current);
      onChange({ ...current, right: { type: 'expression' as const, content: next } });
      cursorPosRef.current = null;
    }
  };

  const handleFunctionInsert = (onChange: (v: any) => void, current: any, fnCode: string) => {
    const prev = getExprContent(current);
    const next = insertAtCursor(prev, fnCode, cursorPosRef.current);
    onChange({ ...current, right: { type: 'expression' as const, content: next } });
    cursorPosRef.current = null;
    setSpelVisible(false);
    setSpelRowIdx(null);
  };

  return (
    <FieldArray name="assign">
      {({ field }) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          {field.map((childField, index) => {
            const row = childField.value as Record<string, any>;
            return (
            <div key={childField.key} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              {/* Left side */}
              <div style={{ width: 150, minWidth: 150, maxWidth: 150 }}>
                {row.operator === 'assign' ? (
                  <VariableSelector
                    style={{ width: '100%', height: 26 } as React.CSSProperties}
                    value={row.left?.content}
                    config={{ placeholder: '选择变量' }}
                    onChange={(v: string[] | undefined) =>
                      childField.onChange({ ...row, left: { type: 'ref', content: v } })
                    }
                  />
                ) : (
                  <BlurInput
                    style={{ height: 26 } as React.CSSProperties}
                    size="small"
                    placeholder="输入名称"
                    value={row.left}
                    onChange={(v: string) => childField.onChange({ ...row, left: v })}
                  />
                )}
              </div>

              {/* Right side — wrap to capture cursor position */}
              <div
                style={{ flexGrow: 1 }}
                onClick={(e) => {
                  const target = (e.target as HTMLElement).querySelector?.('input, textarea')
                    ?? (e.target as HTMLElement).closest?.('input, textarea');
                  if (target) {
                    cursorPosRef.current = (target as HTMLInputElement).selectionStart ?? null;
                  }
                }}
                onKeyUp={(e) => {
                  cursorPosRef.current = (e.target as HTMLInputElement).selectionStart ?? null;
                }}
              >
                <DynamicValueInput
                  readonly={readonly}
                  value={row.right}
                  onChange={(v: any) => childField.onChange({ ...row, right: v })}
                />
              </div>

              {/* Field selector (gear) — inserts at cursor, does not switch type */}
              <Tooltip content="插入字段引用">
                <TreeSelect
                  treeData={treeData}
                  disabled={readonly}
                  dropdownMatchSelectWidth={false}
                  dropdownStyle={{ minWidth: 220 }}
                  size="small"
                  filterTreeNode
                  onChange={(_, node) =>
                    handleFieldInsert(
                      (v: any) => childField.onChange(v),
                      row,
                      node as { keyPath?: string[] },
                    )
                  }
                  triggerRender={() => (
                    <IconButton disabled={readonly} size="small" theme="borderless" icon={<IconSetting size="small" />} />
                  )}
                  showClear={false}
                />
              </Tooltip>

              {/* Function selector (fx) */}
              <Tooltip content="插入通用函数">
                <Popover
                  trigger="custom"
                  visible={spelVisible && spelRowIdx === index && !readonly}
                  onVisibleChange={(v) => { if (!v) { setSpelVisible(false); setSpelRowIdx(null); } }}
                  content={
                    <div style={{ width: 360, maxHeight: 400, display: 'flex', flexDirection: 'column' }}>
                      <div style={{
                        padding: '8px 12px', fontSize: 13, fontWeight: 600,
                        color: 'var(--semi-color-text-0)', borderBottom: '1px solid var(--semi-color-border)',
                      }}>
                        系统通用函数
                      </div>
                      <div style={{ flex: 1, overflow: 'auto' }}>
                        {spelFunctions.map((fn) => {
                          const sig = FUNCTION_SIGNATURES[fn.code];
                          return (
                            <div
                              key={fn.id}
                              onClick={() =>
                                handleFunctionInsert(
                                  (v: any) => childField.onChange(v),
                                  row,
                                  fn.code,
                                )
                              }
                              style={{ padding: '8px 12px', cursor: 'pointer', borderBottom: '1px solid var(--semi-color-border)' }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <Text code style={{ fontSize: 13, fontWeight: 600 }}>{fn.code}</Text>
                                <Text style={{ fontSize: 13 }}>{fn.name}</Text>
                              </div>
                              {sig && (
                                <Text type="quaternary" size="small" style={{ marginTop: 2, display: 'block' }}>
                                  {fn.code}({sig.join(', ')})
                                </Text>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  }
                  position="bottomLeft"
                  style={{ padding: 0 }}
                >
                  <IconButton
                    disabled={readonly}
                    size="small"
                    theme="borderless"
                    icon={<IconCode size="small" />}
                    onClick={() => { setSpelVisible(true); setSpelRowIdx(index); }}
                  />
                </Popover>
              </Tooltip>

              {/* Delete */}
              <div>
                <IconButton
                  size="small"
                  theme="borderless"
                  icon={<IconMinus />}
                  onClick={() => field.remove(index)}
                />
              </div>
            </div>
          );
          })}
          <div style={{ display: 'flex', gap: 5 }}>
            <Button size="small" theme="borderless" icon={<IconPlus />} onClick={() => field.append({ operator: 'assign' })}>
              赋值
            </Button>
            <Button size="small" theme="borderless" icon={<IconPlus />} onClick={() => field.append({ operator: 'declare' })}>
              声明
            </Button>
          </div>
        </div>
      )}
    </FieldArray>
  );
}
