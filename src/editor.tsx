import { useRef, useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DockedPanelLayer } from '@flowgram.ai/panel-manager-plugin';
import { EditorRenderer, FreeLayoutEditorProvider, FreeLayoutPluginContext } from '@flowgram.ai/free-layout-editor';
import { Button, Toast, Input, Avatar } from '@douyinfe/semi-ui';
import { IconSetting, IconPlay, IconChevronLeft } from '@douyinfe/semi-icons';

import '@flowgram.ai/free-layout-editor/index.css';
import './styles/index.css';
import { nodeRegistries } from './nodes';
import { initialData } from './initial-data';
import { useEditorProps } from './hooks';
import { ruleChainApi } from './api/ruleChain';
import type { FlowDocumentJSON } from './typings';

export const Editor = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const editorRef = useRef<FreeLayoutPluginContext | null>(null);
  const [ruleName, setRuleName] = useState('未命名规则');
  const [ruleCode, setRuleCode] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<string>('');
  const [dataVersion, setDataVersion] = useState(0);
  const [editorInitialData, setEditorInitialData] = useState<FlowDocumentJSON>(() => initialData);

  useEffect(() => {
    if (!id) return;

    const loadRule = async () => {
      setLoading(true);
      try {
        const response = await ruleChainApi.get(id);
        const data = response.data;
        setRuleName(data.chainName);
        setRuleCode(data.chainCode || '');

        if (data.graphData) {
          const graphJson =
            typeof data.graphData === 'string'
              ? JSON.parse(data.graphData)
              : data.graphData;

          if (
            graphJson.nodes &&
            Array.isArray(graphJson.nodes) &&
            graphJson.nodes.length > 0
          ) {
            setEditorInitialData(graphJson as FlowDocumentJSON);
            setDataVersion(v => v + 1);
          }
        }
      } catch (err: unknown) {
        console.error('[Editor] Error loading rule:', err);
        const errorObj = err as {
          response?: { data?: { message?: string } };
          message?: string;
        };
        const errorMsg =
          errorObj?.response?.data?.message ||
          errorObj?.message ||
          '加载规则失败';
        Toast.error(`${errorMsg}，使用示例数据`);
        setEditorInitialData(initialData);
      } finally {
        setLoading(false);
      }
    };

    loadRule();
  }, [id]);

  const handleEditorReady = useCallback((ctx: FreeLayoutPluginContext) => {
    editorRef.current = ctx;
  }, []);

  const handleSave = useCallback(async () => {
    const ctx = editorRef.current;
    if (!ctx?.document) {
      Toast.error('编辑器未就绪');
      return;
    }

    setSaving(true);

    try {
      const graphData = ctx.document.toJSON() as FlowDocumentJSON;

      const saveData = {
        id,
        chainName: ruleName || '未命名规则',
        chainCode: ruleCode,
        description: '',
        graphData,
        source: 'VISUAL' as const,
      };

      await ruleChainApi.save(saveData);
      const now = new Date();
      const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
      setLastSaved(timeStr);
      Toast.success(id ? '保存成功' : '创建成功');
    } catch (err: unknown) {
      console.error(err);
      const errorMsg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || '保存失败';
      Toast.error(errorMsg);
    } finally {
      setSaving(false);
    }
  }, [editorRef, id, ruleName, ruleCode]);

  const handleBack = useCallback(() => {
    navigate('/');
  }, [navigate]);

  const editorProps = useEditorProps(editorInitialData, nodeRegistries);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        加载中...
      </div>
    );
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: '#f5f7fa' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 24px',
          background: '#f7f7fc',
          borderBottom: '1px solid #e8e8e8',
          height: '30px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Button
            theme="borderless"
            type="tertiary"
            icon={<IconChevronLeft />}
            onClick={handleBack}
            style={{ color: '#666', padding: '4px' }}
          />
          <Avatar
            size="small"
            style={{
              background: '#52c41a',
              color: '#fff',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            RPA
          </Avatar>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Input
              value={ruleName}
              onChange={(value) => setRuleName(value)}
              style={{
                width: 200,
                border: 'none',
                background: 'transparent',
                padding: 0,
                fontSize: 14,
                fontWeight: 500,
              }}
              placeholder="规则名称"
            />
            {lastSaved && (
              <span style={{ fontSize: 11, color: '#999' }}>
                已自动保存 {lastSaved}
              </span>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Button
            theme="borderless"
            type="tertiary"
            icon={<IconSetting />}
            style={{ color: '#666' }}
          />
          <Button
            theme="solid"
            type="primary"
            icon={<IconPlay size="small" />}
            loading={saving}
            onClick={handleSave}
            style={{
              background: '#7c3aed',
              borderColor: '#7c3aed',
            }}
          >
            发布
          </Button>
        </div>
      </div>

      <div style={{ flex: 1, position: 'relative' }}>
        <FreeLayoutEditorProvider
          key={`${id || 'new'}-${dataVersion}`}
          ref={editorRef}
          {...editorProps}
          onInit={handleEditorReady}
        >
          <div className="doc-free-feature-overview">
            <div className="demo-container">
              <DockedPanelLayer>
                <EditorRenderer className="demo-editor" />
              </DockedPanelLayer>
            </div>
          </div>
        </FreeLayoutEditorProvider>
      </div>
    </div>
  );
};
