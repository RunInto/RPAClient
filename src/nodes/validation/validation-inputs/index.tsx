import { useEffect, useState, useCallback, useRef } from 'react';
import { Field, FieldArray } from '@flowgram.ai/free-layout-editor';
import { useVariableTree } from '@flowgram.ai/form-materials';
import {
  Button,
  Input,
  TreeSelect,
  IconButton,
  Popover,
  Typography,
  Space,
  Tooltip,
} from '@douyinfe/semi-ui';
import {
  IconPlus,
  IconCrossCircleStroked,
  IconSetting,
  IconCode,
} from '@douyinfe/semi-icons';

import { useNodeRenderContext } from '../../../hooks';
import { FormItem, Feedback } from '../../../form-components';
import { spelFunctionApi } from '../../../api/spelFunction';
import type { SpelFunction } from '../../../types';
import type { ValidationItem } from '../types';
import { FUNCTION_SIGNATURES } from '../../variable/spel-utils';

const { Text } = Typography;

export function ValidationInputs() {
  const { readonly } = useNodeRenderContext();
  const treeData = useVariableTree({});
  const [spelFunctions, setSpelFunctions] = useState<SpelFunction[]>([]);
  const [spelVisible, setSpelVisible] = useState(false);
  const [activeFieldName, setActiveFieldName] = useState<string | null>(null);
  const spelLoaded = useRef(false);
  // Maps field name → ref to the expression <input> element
  const inputRefs = useRef<Map<string, HTMLInputElement>>(new Map());

  useEffect(() => {
    if (spelLoaded.current) return;
    spelLoaded.current = true;
    spelFunctionApi.list().then((res) => {
      if (res.data) setSpelFunctions(res.data);
    }).catch(() => {});
  }, []);

  const insertAtCursor = useCallback(
    (onChange: (v: ValidationItem) => void, current: ValidationItem, fieldName: string, text: string) => {
      const input = inputRefs.current.get(fieldName);
      const prev = current.expression || '';
      const pos = input?.selectionStart ?? prev.length;
      const next = prev.slice(0, pos) + text + prev.slice(pos);
      onChange({ ...current, expression: next });
      // Restore cursor position after React re-render
      requestAnimationFrame(() => {
        const el = inputRefs.current.get(fieldName);
        if (el) {
          const newPos = pos + text.length;
          el.setSelectionRange(newPos, newPos);
          el.focus();
        }
      });
    },
    [],
  );

  const handleFieldInsert = useCallback(
    (onChange: (v: ValidationItem) => void, current: ValidationItem, fieldName: string, node: { keyPath?: string[] }) => {
      if (node?.keyPath && Array.isArray(node.keyPath)) {
        insertAtCursor(onChange, current, fieldName, node.keyPath.join('.'));
      }
    },
    [insertAtCursor],
  );

  const handleFunctionInsert = useCallback(
    (onChange: (v: ValidationItem) => void, current: ValidationItem, fieldName: string, fnCode: string) => {
      insertAtCursor(onChange, current, fieldName, fnCode);
      setSpelVisible(false);
      setActiveFieldName(null);
    },
    [insertAtCursor],
  );

  const registerInputRef = useCallback((fieldName: string, el: HTMLInputElement | null) => {
    if (el) {
      inputRefs.current.set(fieldName, el);
    } else {
      inputRefs.current.delete(fieldName);
    }
  }, []);

  const renderSpelPopover = (
    onChange: (v: ValidationItem) => void,
    current: ValidationItem,
    fieldName: string,
  ) => (
    <div style={{ width: 360, maxHeight: 400, display: 'flex', flexDirection: 'column' }}>
      <div
        style={{
          padding: '8px 12px',
          fontSize: 13,
          fontWeight: 600,
          color: 'var(--semi-color-text-0)',
          borderBottom: '1px solid var(--semi-color-border)',
        }}
      >
        系统通用函数
      </div>
      <div style={{ flex: 1, overflow: 'auto' }}>
        {spelFunctions.length === 0 && (
          <div style={{ padding: 20, textAlign: 'center', fontSize: 13, color: 'var(--semi-color-text-2)' }}>
            暂无函数
          </div>
        )}
        {spelFunctions.map((fn) => {
          const sig = FUNCTION_SIGNATURES[fn.code];
          return (
            <div
              key={fn.id}
              onClick={() => handleFunctionInsert(onChange, current, fieldName, fn.code)}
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
              {fn.descr && (
                <Text type="tertiary" size="small" style={{ marginTop: 2, display: 'block' }}>
                  {fn.descr}
                </Text>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <FieldArray name="validations">
      {({ field }) => (
        <>
          {field.map((child, index) => (
            <Field<ValidationItem> key={child.name} name={child.name}>
              {({ field: itemField, fieldState }) => {
                const item = itemField.value;

                return (
                  <>
                    <FormItem name="名称" required={true}>
                      <Input
                        value={item.name}
                        placeholder="校验项名称（用于日志记录）"
                        disabled={readonly}
                        onChange={(v) => itemField.onChange({ ...item, name: v })}
                      />
                    </FormItem>

                    <FormItem name="校验表达式" required={true}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <input
                          ref={(el) => registerInputRef(itemField.name, el)}
                          value={item.expression}
                          placeholder="SpEL 表达式，如 #start_0.amount > 0"
                          disabled={readonly}
                          onChange={(e) => itemField.onChange({ ...item, expression: e.target.value })}
                          style={{
                            flex: 1,
                            minWidth: 0,
                            fontFamily: 'monospace',
                            fontSize: 12,
                            padding: '4px 8px',
                            border: '1px solid var(--semi-color-border)',
                            borderRadius: 'var(--semi-border-radius-small)',
                            outline: 'none',
                            background: readonly ? 'var(--semi-color-disabled-fill)' : 'var(--semi-color-bg-0)',
                          }}
                        />
                        <Tooltip content="插入前置节点字段">
                          <TreeSelect
                            treeData={treeData}
                            disabled={readonly}
                            dropdownMatchSelectWidth={false}
                            dropdownStyle={{ minWidth: 220 }}
                            size="small"
                            filterTreeNode
                            onChange={(_, node) =>
                              handleFieldInsert(itemField.onChange, item, itemField.name, node as { keyPath?: string[] })
                            }
                            triggerRender={() => (
                              <IconButton disabled={readonly} size="small" theme="borderless" icon={<IconSetting size="small" />} />
                            )}
                            showClear={false}
                          />
                        </Tooltip>
                        <Tooltip content="插入系统通用函数">
                          <Popover
                            trigger="custom"
                            visible={spelVisible && activeFieldName === itemField.name && !readonly}
                            onVisibleChange={(v) => { if (!v) { setSpelVisible(false); setActiveFieldName(null); } }}
                            content={renderSpelPopover(itemField.onChange, item, itemField.name)}
                            position="bottomLeft"
                            style={{ padding: 0 }}
                          >
                            <IconButton
                              disabled={readonly}
                              size="small"
                              theme="borderless"
                              icon={<IconCode size="small" />}
                              onClick={() => { setSpelVisible(true); setActiveFieldName(itemField.name); }}
                            />
                          </Popover>
                        </Tooltip>
                      </div>
                    </FormItem>

                    <Space align="center" style={{ width: '100%', marginBottom: 6, paddingLeft: 0 }}>
                      {!readonly && (field.value?.length ?? 0) > 1 && (
                        <Button
                          theme="borderless"
                          icon={<IconCrossCircleStroked />}
                          onClick={() => field.delete(index)}
                        >
                          删除此校验项
                        </Button>
                      )}
                      <Feedback errors={fieldState?.errors} invalid={fieldState?.invalid} />
                    </Space>
                  </>
                );
              }}
            </Field>
          ))}
          {!readonly && (
            <div>
              <Button
                theme="borderless"
                icon={<IconPlus />}
                onClick={() => field.append({ name: '', expression: '' })}
              >
                添加校验项
              </Button>
            </div>
          )}
        </>
      )}
    </FieldArray>
  );
}
