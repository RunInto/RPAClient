import React, { useState, useCallback, useEffect } from 'react';
import {
  Table,
  Button,
  Space,
  Tag,
  Modal,
  Input,
  Card,
  Typography,
  Avatar,
  Dropdown,
  Form,
  Toast,
  Row,
  Col,
} from '@douyinfe/semi-ui';
import {
  IconPlus,
  IconEdit,
  IconDelete,
  IconSearch,
  IconCopy,
  IconPlay,
  IconMore,
  IconFile,
} from '@douyinfe/semi-icons';
import { useNavigate } from 'react-router-dom';
import { ruleChainApi } from '../../../api/ruleChain';
import type { RuleChainConfig } from '../../../types';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

interface RuleListContentProps {
  onCreate: () => void;
}

const RuleListContent: React.FC<RuleListContentProps> = ({ onCreate }) => {
  const navigate = useNavigate();
  const [rules, setRules] = useState<RuleChainConfig[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingRule, setEditingRule] = useState<RuleChainConfig | null>(null);
  const [editFormApi] = Form.useForm();

  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [viewingRule, setViewingRule] = useState<RuleChainConfig | null>(null);

  const fetchRules = useCallback(async () => {
    setLoading(true);
    try {
      const response = await ruleChainApi.list();
      setRules(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRules();
  }, [fetchRules]);

  useEffect(() => {
    if (editingRule) {
      editFormApi.setValues({
        chainName: editingRule.chainName,
        chainCode: editingRule.chainCode,
        description: editingRule.description,
        procCode: editingRule.procCode || '',
        procVersion: editingRule.procVersion ?? 0,
        formCode: editingRule.formCode || '',
        regulaVer: editingRule.regulaVer ?? 0,
        regulaStatu: editingRule.regulaStatu || '',
        tableCode: editingRule.tableCode || '',
        tableId: editingRule.tableId || '',
        suCode: editingRule.suCode || '',
        beCode: editingRule.beCode || '',
      });
    } else {
      editFormApi.reset();
    }
  }, [editingRule, editFormApi]);

  const handleDelete = (record: RuleChainConfig) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除规则 "${record.chainName}" 吗？`,
      onOk: async () => {
        try {
          await ruleChainApi.delete(record.id);
          Toast.success('删除成功');
          fetchRules();
        } catch (err) {
          console.error(err);
          Toast.error('删除失败');
        }
      },
    });
  };

  const handleEdit = (record: RuleChainConfig) => {
    setEditingRule(record);
    setEditModalVisible(true);
  };

  const handleView = (record: RuleChainConfig) => {
    setViewingRule(record);
    setViewModalVisible(true);
  };

  const handleEditSubmit = async (values: {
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
    if (!editingRule) return;
    try {
      await ruleChainApi.save({
        id: editingRule.id,
        chainName: values.chainName,
        chainCode: values.chainCode,
        description: values.description,
        graphData: editingRule.graphData ? JSON.parse(editingRule.graphData) : { nodes: [], edges: [] },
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
      Toast.success('更新成功');
      setEditModalVisible(false);
      fetchRules();
    } catch (err) {
      console.error(err);
      Toast.error('更新失败');
    }
  };

  const handleCopy = async (record: RuleChainConfig) => {
    try {
      await ruleChainApi.save({
        chainName: `${record.chainName}_copy`,
        chainCode: `${record.chainCode}_copy`,
        description: record.description,
        graphData: record.graphData ? JSON.parse(record.graphData) : { nodes: [], edges: [] },
      });
      Toast.success('复制成功');
      fetchRules();
    } catch (err) {
      console.error(err);
      Toast.error('复制失败');
    }
  };

  const filteredRules = rules.filter(
    (rule) =>
      rule.chainName.toLowerCase().includes(searchText.toLowerCase()) ||
      (rule.chainCode && rule.chainCode.toLowerCase().includes(searchText.toLowerCase())) ||
      (rule.description &&
        rule.description.toLowerCase().includes(searchText.toLowerCase()))
  );

  const columns = [
    {
      title: '规则名称',
      dataIndex: 'chainName',
      key: 'chainName',
      render: (text: string, record: RuleChainConfig) => (
        <Space>
          <Avatar color="blue" size="small">
            <IconFile />
          </Avatar>
          <Space vertical spacing={0} align="start">
            <Text strong>{text}</Text>
            <Text type="tertiary" size="small">
              {record.description || '无描述'}
            </Text>
          </Space>
        </Space>
      ),
    },
    {
      title: '规则编码',
      dataIndex: 'chainCode',
      key: 'chainCode',
      render: (text: string) => <Text type="secondary">{text || '-'}</Text>,
    },
    {
      title: '类型',
      dataIndex: 'source',
      key: 'source',
      render: (source: string) => (
        <Tag color={source === 'manual' ? 'blue' : 'green'} size="small">
          {source === 'manual' ? '工作流' : '自动生成'}
        </Tag>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colorMap: Record<string, 'grey' | 'green' | 'orange'> = {
          DRAFT: 'grey',
          PUBLISHED: 'green',
          ARCHIVED: 'orange',
        };
        const labelMap: Record<string, string> = {
          DRAFT: '草稿',
          PUBLISHED: '已发布',
          ARCHIVED: '已归档',
        };
        return <Tag color={colorMap[status] || 'grey'} size="small">{labelMap[status] || status}</Tag>;
      },
    },
    {
      title: '流程编号',
      dataIndex: 'procCode',
      key: 'procCode',
      render: (text: string) => <Text type="secondary" size="small">{text || '-'}</Text>,
    },
    {
      title: '规则状态',
      dataIndex: 'regulaStatu',
      key: 'regulaStatu',
      render: (status: string) => {
        if (status === '1') return <Tag color="red" size="small">弃用</Tag>;
        if (status === '0') return <Tag color="orange" size="small">禁用</Tag>;
        return <Tag size="small">{status || '-'}</Tag>;
      },
    },
    {
      title: '表单编号',
      dataIndex: 'formCode',
      key: 'formCode',
      render: (text: string) => <Text type="secondary" size="small">{text || '-'}</Text>,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      render: (time: string) => (
        <Text type="secondary" size="small">
          {dayjs(time).format('YYYY-MM-DD HH:mm')}
        </Text>
      ),
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
      key: 'updateTime',
      render: (time: string) => (
        <Text type="secondary" size="small">
          {dayjs(time).format('YYYY-MM-DD HH:mm')}
        </Text>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: RuleChainConfig) => (
        <Dropdown
          render={
            <Dropdown.Menu>
              <Dropdown.Item onClick={() => handleEdit(record)}>
                <IconEdit /> 编辑
              </Dropdown.Item>
              <Dropdown.Item onClick={() => handleView(record)}>
                <IconFile /> 查看
              </Dropdown.Item>
              <Dropdown.Item onClick={() => navigate(`/designer/${record.id}`)}>
                <IconPlay /> 设计
              </Dropdown.Item>
              <Dropdown.Item onClick={() => handleCopy(record)}>
                <IconCopy /> 复制
              </Dropdown.Item>
              <Dropdown.Item type="danger" onClick={() => handleDelete(record)}>
                <IconDelete /> 删除
              </Dropdown.Item>
            </Dropdown.Menu>
          }
        >
          <Button icon={<IconMore />} theme="borderless" type="tertiary" />
        </Dropdown>
      ),
    },
  ];

  return (
    <>
      <Card
        title={
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Title heading={5} style={{ margin: 0 }}>
              规则列表
            </Title>
            <Space>
              <Input
                placeholder="搜索规则..."
                prefix={<IconSearch />}
                value={searchText}
                onChange={(value) => setSearchText(value)}
                style={{ width: 280 }}
                showClear
              />
              <Button theme="solid" type="primary" icon={<IconPlus />} onClick={onCreate}>
                新建规则
              </Button>
            </Space>
          </div>
        }
        bordered={false}
        bodyStyle={{ padding: 0 }}
      >
        <Table
          columns={columns}
          dataSource={filteredRules}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            formatPageText: (pageInfo) => `共 ${pageInfo?.total ?? 0} 条规则`,
          }}
        />
      </Card>

      <Modal
        title="编辑规则"
        visible={editModalVisible}
        onOk={() => editFormApi.submitForm()}
        onCancel={() => setEditModalVisible(false)}
        okText="确定"
        cancelText="取消"
        centered
      >
        <Form
          form={editFormApi}
          onSubmit={handleEditSubmit}
          layout="vertical"
          style={{ marginTop: 16 }}
        >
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

      <Modal
        title="查看规则"
        visible={viewModalVisible}
        onCancel={() => setViewModalVisible(false)}
        cancelText="关闭"
        centered
        footer={null}
      >
        {viewingRule && (
          <div style={{ marginTop: 16 }}>
            <Row style={{ marginBottom: 16 }}>
              <Col span={24}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>规则名称</Text>
                <Input disabled value={viewingRule.chainName} style={{ width: '100%' }} />
              </Col>
            </Row>
            <Row style={{ marginBottom: 16 }}>
              <Col span={24}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>规则编码</Text>
                <Input disabled value={viewingRule.chainCode || '无'} style={{ width: '100%' }} />
              </Col>
            </Row>
            <Row style={{ marginBottom: 16 }}>
              <Col span={24}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>规则描述</Text>
                <Input disabled value={viewingRule.description || '无'} style={{ width: '100%' }} />
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>类型</Text>
                <Input disabled value={viewingRule.source === 'manual' ? '工作流' : '自动生成'} style={{ width: '100%' }} />
              </Col>
              <Col span={12}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>状态</Text>
                <Input
                  disabled
                  value={
                    viewingRule.status === 'DRAFT' ? '草稿' :
                    viewingRule.status === 'PUBLISHED' ? '已发布' :
                    viewingRule.status === 'ARCHIVED' ? '已归档' : viewingRule.status
                  }
                  style={{ width: '100%' }}
                />
              </Col>
            </Row>
            <Row gutter={16} style={{ marginTop: 16 }}>
              <Col span={12}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>流程编号</Text>
                <Input disabled value={viewingRule.procCode || '-'} style={{ width: '100%' }} />
              </Col>
              <Col span={12}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>流程版本</Text>
                <Input disabled value={String(viewingRule.procVersion ?? 0)} style={{ width: '100%' }} />
              </Col>
            </Row>
            <Row gutter={16} style={{ marginTop: 16 }}>
              <Col span={12}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>表单编号</Text>
                <Input disabled value={viewingRule.formCode || '-'} style={{ width: '100%' }} />
              </Col>
              <Col span={12}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>审批规则版本</Text>
                <Input disabled value={String(viewingRule.regulaVer ?? 0)} style={{ width: '100%' }} />
              </Col>
            </Row>
            <Row gutter={16} style={{ marginTop: 16 }}>
              <Col span={12}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>规则状态</Text>
                <Input
                  disabled
                  value={
                    viewingRule.regulaStatu === '1' ? '弃用' :
                    viewingRule.regulaStatu === '0' ? '禁用' : (viewingRule.regulaStatu || '-')
                  }
                  style={{ width: '100%' }}
                />
              </Col>
              <Col span={12}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>表编号</Text>
                <Input disabled value={viewingRule.tableCode || '-'} style={{ width: '100%' }} />
              </Col>
            </Row>
            <Row gutter={16} style={{ marginTop: 16 }}>
              <Col span={12}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>表ID</Text>
                <Input disabled value={viewingRule.tableId || '-'} style={{ width: '100%' }} />
              </Col>
              <Col span={12}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>业务对象编号</Text>
                <Input disabled value={viewingRule.suCode || '-'} style={{ width: '100%' }} />
              </Col>
            </Row>
            <Row gutter={16} style={{ marginTop: 16 }}>
              <Col span={12}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>业务实体编号</Text>
                <Input disabled value={viewingRule.beCode || '-'} style={{ width: '100%' }} />
              </Col>
              <Col span={12}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>创建时间</Text>
                <Input disabled value={dayjs(viewingRule.createTime).format('YYYY-MM-DD HH:mm:ss')} style={{ width: '100%' }} />
              </Col>
            </Row>
            <Row gutter={16} style={{ marginTop: 16 }}>
              <Col span={12}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>更新时间</Text>
                <Input disabled value={dayjs(viewingRule.updateTime).format('YYYY-MM-DD HH:mm:ss')} style={{ width: '100%' }} />
              </Col>
            </Row>
          </div>
        )}
      </Modal>
    </>
  );
};

export default RuleListContent;
