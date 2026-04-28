import React from 'react';
import {
  Layout,
  Nav,
  Button,
  Avatar,
  Space,
  Modal,
  Form,
  Typography,
  Breadcrumb,
  Row,
  Col,
} from '@douyinfe/semi-ui';
import {
  IconPlus,
  IconHome,
  IconFile,
  IconUser,
  IconCode,
  IconSetting,
  IconList,
} from '@douyinfe/semi-icons';
import { ruleChainApi } from '../../api/ruleChain';
import { approvalStatsApi } from '../../api/approvalStats';
import type { ApprovalStatsRecord } from '../../api/approvalStats';
import type { RuleChainConfig } from '../../types';
import {
  StatsContent,
  QuickStart,
  RuleListContent,
  SpelFunctionContent,
  SettingsContent,
  ApprovalLogContent,
} from './components';

const { Sider, Content } = Layout;
const { Text } = Typography;

type ViewType = 'home' | 'ruleList' | 'spelFunction' | 'settings' | 'approvalLog';

interface ViewConfig {
  key: ViewType;
  label: string;
  breadcrumb: string;
}

const viewConfigs: ViewConfig[] = [
  { key: 'home', label: '主页', breadcrumb: '主页' },
  { key: 'ruleList', label: '规则列表', breadcrumb: '规则列表' },
  { key: 'spelFunction', label: '通用函数维护', breadcrumb: '通用函数维护' },
  { key: 'settings', label: '系统设置', breadcrumb: '系统设置' },
  { key: 'approvalLog', label: '审批日志查询', breadcrumb: '审批日志查询' },
];

const HomePage: React.FC = () => {
  const [modalVisible, setModalVisible] = React.useState(false);
  const [editingRule, setEditingRule] = React.useState<RuleChainConfig | null>(null);
  const [formApi] = Form.useForm();
  const [currentView, setCurrentView] = React.useState<ViewType>('home');
  const [approvalStats, setApprovalStats] = React.useState<ApprovalStatsRecord[]>([]);
  const [approvalStatsLoading, setApprovalStatsLoading] = React.useState(false);

  React.useEffect(() => {
    const fetchApprovalStats = async () => {
      setApprovalStatsLoading(true);
      try {
        const res = await approvalStatsApi.list();
        if (res.code === 200 && res.data) {
          setApprovalStats(res.data.records || []);
        }
      } catch (err) {
        console.error('获取审批统计失败:', err);
      } finally {
        setApprovalStatsLoading(false);
      }
    };
    fetchApprovalStats();
  }, []);

  const handleCreate = () => {
    setEditingRule(null);
    formApi.reset();
    setModalVisible(true);
  };

  const handleSubmit = async (values: {
    chainName: string;
    chainCode: string;
    description?: string;
    procCode?: string;
    procVersion?: number;
    formCode?: string;
    regulaVer?: number;
    regulaStatu?: string;
    tableCode?: string;
    tableId?: string;
    suCode?: string;
    beCode?: string;
  }) => {
    try {
      if (editingRule) {
        await ruleChainApi.save({
          id: editingRule.id,
          chainName: values.chainName,
          chainCode: values.chainCode || editingRule.chainCode,
          description: values.description,
          graphData: editingRule.graphData
            ? JSON.parse(editingRule.graphData)
            : { nodes: [], edges: [] },
          procCode: values.procCode,
          procVersion: values.procVersion,
          formCode: values.formCode,
          regulaVer: values.regulaVer,
          regulaStatu: values.regulaStatu,
          tableCode: values.tableCode,
          tableId: values.tableId,
          suCode: values.suCode,
          beCode: values.beCode,
        });
      } else {
        await ruleChainApi.save({
          ...values,
          graphData: { nodes: [], edges: [] },
        });
      }
      setModalVisible(false);
    } catch (err) {
      console.error(err);
    }
  };

  const currentViewConfig = viewConfigs.find((v) => v.key === currentView);

  const sidebarMenuItems = [
    { itemKey: 'home', text: '主页', icon: <IconHome /> },
    { itemKey: 'ruleList', text: '规则列表', icon: <IconFile /> },
    { itemKey: 'spelFunction', text: '通用函数维护', icon: <IconCode /> },
    { itemKey: 'settings', text: '系统设置', icon: <IconSetting /> },
    { itemKey: 'approvalLog', text: '审批日志查询', icon: <IconList /> },
  ];

  const renderContent = () => {
    switch (currentView) {
      case 'home':
        return (
          <>
            <StatsContent
              onNavigateToSpelFunctions={() => setCurrentView('spelFunction')}
              approvalStats={approvalStats}
              loading={approvalStatsLoading}
            />
            <QuickStart
              onCreateWorkflow={handleCreate}
              onNavigateToSpelFunctions={() => setCurrentView('spelFunction')}
            />
          </>
        );
      case 'ruleList':
        return <RuleListContent onCreate={handleCreate} />;
      case 'spelFunction':
        return <SpelFunctionContent />;
      case 'settings':
        return <SettingsContent />;
      case 'approvalLog':
        return <ApprovalLogContent />;
      default:
        return null;
    }
  };

  return (
    <Layout style={{ minHeight: '100vh', backgroundColor: '#f5f7fa' }}>
      <Sider style={{ backgroundColor: '#1e1e2d' }}>
        <Nav
          style={{ height: '100%', maxWidth: 220, backgroundColor: '#1e1e2d' }}
          items={sidebarMenuItems}
          onSelect={({ itemKey }) => setCurrentView(itemKey as ViewType)}
          selectedKeys={[currentView]}
          header={{
            logo: (
              <Avatar
                style={{ backgroundColor: '#7c3aed' }}
                size="small"
              >
                <IconUser />
              </Avatar>
            ),
            text: 'RPA工作流平台',
            style: { color: '#fff' },
          }}
          footer={
            <div
              style={{
                padding: '12px 16px',
                borderTop: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <Space vertical spacing="tight" style={{ width: '100%' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <Text type="tertiary" size="small" style={{ color: 'rgba(255,255,255,0.5)' }}>
                    超积分
                  </Text>
                  <Text
                    strong
                    size="small"
                    style={{ color: '#f0ad4e' }}
                  >
                    6,500
                  </Text>
                </div>
                <Text type="tertiary" size="small" style={{ color: 'rgba(255,255,255,0.35)' }}>
                  升级解锁更多权益
                </Text>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    marginTop: 8,
                    paddingTop: 8,
                    borderTop: '1px solid rgba(255,255,255,0.08)',
                  }}
                >
                  <Avatar size="extra-small" style={{ marginRight: 8, backgroundColor: '#7c3aed' }}>
                    U
                  </Avatar>
                  <Text size="small" style={{ color: 'rgba(255,255,255,0.7)' }}>test123456</Text>
                </div>
              </Space>
            </div>
          }
        >
          <div style={{ padding: '16px' }}>
            <Button
              icon={<IconPlus />}
              block
              theme="solid"
              type="primary"
              onClick={handleCreate}
              style={{ background: '#7c3aed', borderColor: '#7c3aed' }}
            >
              创建工作流
            </Button>
          </div>
        </Nav>
      </Sider>

      <Layout>
        <Content style={{ padding: '24px', backgroundColor: '#f5f7fa' }}>
          <Breadcrumb
            style={{ marginBottom: '20px' }}
            routes={['首页', currentViewConfig?.breadcrumb || '']}
          />
          {renderContent()}
        </Content>
      </Layout>

      <Modal
        title={editingRule ? '编辑规则' : '创建规则'}
        visible={modalVisible}
        onOk={() => formApi.submitForm()}
        onCancel={() => setModalVisible(false)}
        okText="确定"
        cancelText="取消"
        centered
      >
        <Form form={formApi} onSubmit={handleSubmit} layout="vertical">
          <Form.Input
            field="chainName"
            label="规则名称"
            rules={[{ required: true, message: '请输入规则名称' }]}
            placeholder="请输入规则名称"
          />
          <Form.Input
            field="chainCode"
            label="规则编码"
            rules={[{ required: true, message: '请输入规则编码' }]}
            placeholder="请输入规则编码（英文字母+数字，用于YAML/XML生成）"
            disabled={!!editingRule}
          />
          <Form.TextArea
            field="description"
            label="规则描述"
            placeholder="请输入规则描述"
            rows={3}
          />
          <Row gutter={16}>
            <Col span={12}>
              <Form.Input
                field="procCode"
                label="流程编号"
                placeholder="请输入流程编号"
              />
            </Col>
            <Col span={12}>
              <Form.InputNumber
                field="procVersion"
                label="流程版本"
                placeholder="请输入流程版本"
                min={0}
                style={{ width: '100%' }}
              />
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Input
                field="formCode"
                label="表单编号"
                placeholder="请输入表单编号"
              />
            </Col>
            <Col span={12}>
              <Form.InputNumber
                field="regulaVer"
                label="审批规则版本"
                placeholder="请输入审批规则版本"
                min={0}
                style={{ width: '100%' }}
              />
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Select
                field="regulaStatu"
                label="规则状态"
                placeholder="请选择规则状态"
                optionList={[
                  { label: '禁用', value: '0' },
                  { label: '弃用', value: '1' },
                ]}
              />
            </Col>
            <Col span={12}>
              <Form.Input
                field="tableCode"
                label="表编号"
                placeholder="请输入表编号"
              />
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Input
                field="tableId"
                label="表ID"
                placeholder="请输入表ID"
              />
            </Col>
            <Col span={12}>
              <Form.Input
                field="suCode"
                label="业务对象编号"
                placeholder="请输入业务对象编号"
              />
            </Col>
          </Row>
          <Form.Input
            field="beCode"
            label="业务实体编号"
            placeholder="请输入业务实体编号"
          />
        </Form>
      </Modal>
    </Layout>
  );
};

export default HomePage;
