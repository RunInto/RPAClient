import React, { useState, useCallback, useEffect } from 'react';
import {
  Card,
  Typography,
  Table,
  Input,
  Select,
  Space,
  Button,
  Modal,
  Row,
  Col,
} from '@douyinfe/semi-ui';
import {
  IconSearch,
  IconEyeOpened,
} from '@douyinfe/semi-icons';
import { approvalLogApi, ApprovalLog } from '../../../api/approvalLog';
import dayjs from 'dayjs';
import { Tooltip } from '@douyinfe/semi-ui';

const { Title, Text } = Typography;

const ApprovalLogContent: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ApprovalLog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [dataId, setDataId] = useState('');
  const [approFlag, setApproFlag] = useState('');

  const [detailVisible, setDetailVisible] = useState(false);
  const [viewingLog, setViewingLog] = useState<ApprovalLog | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await approvalLogApi.list({
        page,
        size: pageSize,
        dataId: dataId || undefined,
        approFlag: approFlag || undefined,
      });
      setData(response.data.content);
      setTotal(response.data.totalElements);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, dataId, approFlag]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearch = () => {
    setPage(0);
    fetchData();
  };

  const handleReset = () => {
    setDataId('');
    setApproFlag('');
    setPage(0);
  };

  const handleView = (record: ApprovalLog) => {
    setViewingLog(record);
    setDetailVisible(true);
  };

  const columns = [
    {
      title: '数据ID',
      dataIndex: 'dataId',
      key: 'dataId',
      width: 180,
      ellipsis: true,
    },
    {
      title: '规则编码',
      dataIndex: 'code',
      key: 'code',
      width: 150,
      ellipsis: true,
    },
    {
      title: '节点编码',
      dataIndex: 'nodeCode',
      key: 'nodeCode',
      width: 120,
      ellipsis: true,
    },
    {
      title: '审批结果',
      dataIndex: 'approFlag',
      key: 'approFlag',
      width: 100,
      render: (flag: string) => {
        const labelMap: Record<string, string> = {
          '1': '通过',
          '2': '拒绝',
          '3': '转人工',
          '0': '待审批',
        };
        return <Text size="small">{labelMap[flag] || flag}</Text>;
      },
    },
    {
      title: '单据状态',
      dataIndex: 'billstatus',
      key: 'billstatus',
      width: 100,
      render: (status: string) => (
        <Text type="secondary" size="small">{status || '-'}</Text>
      ),
    },
    {
      title: '审批时间',
      dataIndex: 'approTime',
      key: 'approTime',
      width: 160,
      render: (time: string) => (
        <Text type="secondary" size="small">
          {time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '-'}
        </Text>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 160,
      render: (time: string) => (
        <Text type="secondary" size="small">
          {time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '-'}
        </Text>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 60,
      render: (_: unknown, record: ApprovalLog) => (
        <Tooltip content="查看">
          <Button
            theme="borderless"
            icon={<IconEyeOpened />}
            onClick={() => handleView(record)}
          />
        </Tooltip>
      ),
    },
  ];

  const approFlagMap: Record<string, string> = {
    '1': '通过',
    '2': '拒绝',
    '3': '转人工',
    '0': '待审批',
  };

  return (
    <>
      <Card bordered={false}>
        <Title heading={5} style={{ margin: '0 0 16px 0' }}>审批日志查询</Title>

        <Space spacing="loose" style={{ marginBottom: 16 }}>
          <Input
            placeholder="数据ID"
            value={dataId}
            onChange={(value) => setDataId(value)}
            style={{ width: 200 }}
          />
          <Select
            placeholder="审批结果"
            onChange={(value) => setApproFlag(value as string)}
            style={{ width: 120 }}
          >
            <Select.Option value="1">通过</Select.Option>
            <Select.Option value="2">拒绝</Select.Option>
            <Select.Option value="3">转人工</Select.Option>
            <Select.Option value="0">待审批</Select.Option>
          </Select>
          <Button icon={<IconSearch />} onClick={handleSearch}>查询</Button>
          <Button onClick={handleReset}>重置</Button>
        </Space>

        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          pagination={{
            currentPage: page + 1,
            pageSize,
            total,
            onPageChange: (p) => setPage(p - 1),
            onPageSizeChange: (s) => {
              setPageSize(s);
              setPage(0);
            },
            showSizeChanger: true,
            showQuickJumper: true,
            formatPageText: () => `${page * pageSize + 1}-${Math.min((page + 1) * pageSize, total)} 共 ${total} 条`,
          }}
          scroll={{ x: 1200 }}
        />
      </Card>

      <Modal
        title="审批日志详情"
        visible={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        centered
        width={640}
      >
        {viewingLog && (
          <div style={{ marginTop: 16 }}>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>数据ID</Text>
                <Text size="small" style={{ wordBreak: 'break-all' }}>{viewingLog.dataId || '-'}</Text>
              </Col>
              <Col span={12}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>规则编码</Text>
                <Text size="small">{viewingLog.code || '-'}</Text>
              </Col>
              <Col span={12}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>节点编码</Text>
                <Text size="small">{viewingLog.nodeCode || '-'}</Text>
              </Col>
              <Col span={12}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>审批结果</Text>
                <Text size="small">{approFlagMap[viewingLog.approFlag] || viewingLog.approFlag || '-'}</Text>
              </Col>
              <Col span={12}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>单据状态</Text>
                <Text size="small">{viewingLog.billstatus || '-'}</Text>
              </Col>
              <Col span={12}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>审批时间</Text>
                <Text size="small">{viewingLog.approTime ? dayjs(viewingLog.approTime).format('YYYY-MM-DD HH:mm:ss') : '-'}</Text>
              </Col>
              <Col span={12}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>创建时间</Text>
                <Text size="small">{viewingLog.createTime ? dayjs(viewingLog.createTime).format('YYYY-MM-DD HH:mm:ss') : '-'}</Text>
              </Col>
              <Col span={12}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>流程实例</Text>
                <Text size="small">{viewingLog.processinstance || '-'}</Text>
              </Col>
              <Col span={24}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>流程摘要</Text>
                <Text size="small">{viewingLog.procSumma || '-'}</Text>
              </Col>
              <Col span={24}>
                <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 4 }}>审批详情</Text>
                <Text size="small">{viewingLog.inspDetai || '-'}</Text>
              </Col>
            </Row>
          </div>
        )}
      </Modal>
    </>
  );
};

export default ApprovalLogContent;
