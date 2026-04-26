import React from 'react';
import {
  Button,
  Avatar,
  Dropdown,
  Space,
  Input,
  Table,
  Tag,
  Typography,
  Card,
} from '@douyinfe/semi-ui';
import {
  IconSearch,
  IconMore,
  IconFile,
  IconEdit,
  IconDelete,
  IconCopy,
  IconBolt,
  IconPlus,
  IconHelpCircle,
} from '@douyinfe/semi-icons';
import { useNavigate } from 'react-router-dom';
import type { RuleChainConfig } from '../../../types';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

interface HomeContentProps {
  rules: RuleChainConfig[];
  loading: boolean;
  onCreate: () => void;
  onDelete: (record: RuleChainConfig) => void;
}

const HomeContent: React.FC<HomeContentProps> = ({
  rules,
  loading,
  onCreate,
  onDelete,
}) => {
  const navigate = useNavigate();

  const columns = [
    {
      title: '名称',
      dataIndex: 'chainName',
      key: 'chainName',
      render: (text: string, record: RuleChainConfig) => (
        <Space>
          <Avatar color="green" size="small">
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
      title: '更新时间',
      dataIndex: 'updateTime',
      key: 'updateTime',
      render: (time: string) => (
        <Text type="secondary" size="small">
          {dayjs(time).format('YYYY-MM-DD HH:mm:ss')}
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
              <Dropdown.Item onClick={() => navigate(`/rules/edit/${record.id}`)}>
                <IconEdit /> 编辑
              </Dropdown.Item>
              <Dropdown.Item onClick={() => navigate(`/rules/edit/${record.id}`)}>
                <IconFile /> 查看
              </Dropdown.Item>
              <Dropdown.Item onClick={() => navigate(`/designer/${record.id}`)}>
                <IconBolt /> 设计
              </Dropdown.Item>
              <Dropdown.Item>
                <IconCopy /> 复制
              </Dropdown.Item>
              <Dropdown.Item type="danger" onClick={() => onDelete(record)}>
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
              我的工作流
            </Title>
            <Space>
              <Input
                placeholder="搜索规则..."
                prefix={<IconSearch />}
                style={{ width: 280 }}
                showClear
              />
              <Button
                theme="solid"
                type="primary"
                icon={<IconPlus />}
                onClick={onCreate}
              >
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
          dataSource={rules}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            formatPageText: (pageInfo) => `共 ${pageInfo?.total ?? 0} 条规则`,
          }}
        />
      </Card>

      <Card
        style={{ marginTop: 24 }}
        title={
          <Title heading={6} style={{ margin: 0 }}>
            快速开始
          </Title>
        }
        bordered={false}
      >
        <Space spacing="loose">
          <div onClick={onCreate} style={{ cursor: 'pointer' }}>
            <Card
              shadows="hover"
              style={{ width: 240 }}
              bodyStyle={{ padding: '16px' }}
            >
              <Space vertical align="start" spacing="tight">
                <Avatar
                  style={{
                    backgroundColor: 'var(--semi-color-primary-light-default)',
                    color: 'var(--semi-color-primary)',
                  }}
                >
                  <IconPlus />
                </Avatar>
                <Text strong>创建新工作流</Text>
                <Text type="tertiary" size="small">
                  从零开始构建自动化流程
                </Text>
              </Space>
            </Card>
          </div>
          <Card
            shadows="hover"
            style={{ width: 240, cursor: 'pointer' }}
            bodyStyle={{ padding: '16px' }}
          >
            <Space vertical align="start" spacing="tight">
              <Avatar
                style={{
                  backgroundColor: 'var(--semi-color-success-light-default)',
                  color: 'var(--semi-color-success)',
                }}
              >
                <IconFile />
              </Avatar>
              <Text strong>导入模板</Text>
              <Text type="tertiary" size="small">
                使用预设模板快速开始
              </Text>
            </Space>
          </Card>
          <Card
            shadows="hover"
            style={{ width: 240, cursor: 'pointer' }}
            bodyStyle={{ padding: '16px' }}
          >
            <Space vertical align="start" spacing="tight">
              <Avatar
                style={{
                  backgroundColor: 'var(--semi-color-warning-light-default)',
                  color: 'var(--semi-color-warning)',
                }}
              >
                <IconHelpCircle />
              </Avatar>
              <Text strong>查看文档</Text>
              <Text type="tertiary" size="small">
                了解如何使用RPA平台
              </Text>
            </Space>
          </Card>
        </Space>
      </Card>
    </>
  );
};

export default HomeContent;
