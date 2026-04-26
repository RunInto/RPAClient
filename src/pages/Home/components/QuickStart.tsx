import React from 'react';
import { Card, Avatar, Space, Typography } from '@douyinfe/semi-ui';
import {
  IconPlus,
  IconFile,
  IconHelpCircle,
  IconCode,
} from '@douyinfe/semi-icons';

const { Text } = Typography;

interface QuickStartProps {
  onCreateWorkflow?: () => void;
  onNavigateToSpelFunctions?: () => void;
}

const QuickStart: React.FC<QuickStartProps> = ({
  onCreateWorkflow,
  onNavigateToSpelFunctions,
}) => {
  return (
    <Card
      style={{ marginTop: 24 }}
      title={
        <Typography.Title heading={6} style={{ margin: 0 }}>
          快速开始
        </Typography.Title>
      }
      bordered={false}
    >
      <Space spacing="loose">
        <div onClick={onCreateWorkflow} style={{ cursor: 'pointer' }}>
          <Card shadows="hover" style={{ width: 160 }} bodyStyle={{ padding: '16px' }}>
            <Space vertical align="start" spacing="tight">
              <Avatar
                style={{
                  backgroundColor: 'var(--semi-color-primary-light-default)',
                  color: 'var(--semi-color-primary)',
                }}
              >
                <IconPlus />
              </Avatar>
              <Text strong>创建工作流</Text>
              <Text type="tertiary" size="small">
                从零开始构建
              </Text>
            </Space>
          </Card>
        </div>

        <div onClick={onNavigateToSpelFunctions} style={{ cursor: 'pointer' }}>
          <Card shadows="hover" style={{ width: 160 }} bodyStyle={{ padding: '16px' }}>
            <Space vertical align="start" spacing="tight">
              <Avatar
                style={{
                  backgroundColor: 'var(--semi-color-warning-light-default)',
                  color: 'var(--semi-color-warning)',
                }}
              >
                <IconCode />
              </Avatar>
              <Text strong>通用函数</Text>
              <Text type="tertiary" size="small">
                维护SpEL函数
              </Text>
            </Space>
          </Card>
        </div>

        <Card
          shadows="hover"
          style={{ width: 160, cursor: 'pointer' }}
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
              使用预设模板
            </Text>
          </Space>
        </Card>

        <Card
          shadows="hover"
          style={{ width: 160, cursor: 'pointer' }}
          bodyStyle={{ padding: '16px' }}
        >
          <Space vertical align="start" spacing="tight">
            <Avatar
              style={{
                backgroundColor: 'var(--semi-color-danger-light-default)',
                color: 'var(--semi-color-danger)',
              }}
            >
              <IconHelpCircle />
            </Avatar>
            <Text strong>查看文档</Text>
            <Text type="tertiary" size="small">
              了解如何使用
            </Text>
          </Space>
        </Card>
      </Space>
    </Card>
  );
};

export default QuickStart;
