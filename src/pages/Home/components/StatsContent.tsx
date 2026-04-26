import React from 'react';
import { Card, Typography, Space, Skeleton } from '@douyinfe/semi-ui';
import { VChart } from '@visactor/react-vchart';
import type { ApprovalStatsRecord } from '../../../api/approvalStats';

const { Title, Text } = Typography;

interface StatsContentProps {
  workflowCount?: number;
  todayExecCount?: number;
  functionCount?: number;
  successRate?: number;
  onNavigateToSpelFunctions?: () => void;
  approvalStats?: ApprovalStatsRecord[];
  loading?: boolean;
}

const workflowTrendData = [
  { date: '周一', count: 12 },
  { date: '周二', count: 19 },
  { date: '周三', count: 15 },
  { date: '周四', count: 22 },
  { date: '周五', count: 18 },
  { date: '周六', count: 8 },
  { date: '周日', count: 5 },
];

const categoryData = [
  { category: '数据处理', value: 45 },
  { category: '文件操作', value: 25 },
  { category: 'API调用', value: 20 },
  { category: '其他', value: 10 },
];

const areaChartSpec = {
  type: 'area',
  data: [
    {
      id: 'trendData',
      values: workflowTrendData,
    },
  ],
  xField: 'date',
  yField: 'count',
  area: {
    style: {
      fill: {
        gradient: 'linear',
        x0: 0,
        y0: 0,
        x1: 0,
        y1: 1,
        stops: [
          { offset: 0, color: '#725AC1' },
          { offset: 1, color: '#725AC100' },
        ],
      },
    },
  },
  line: {
    style: {
      stroke: '#725AC1',
      lineWidth: 2,
    },
  },
  point: {
    style: {
      fill: '#725AC1',
      size: 4,
    },
  },
  xAxis: {
    label: { style: { fontSize: 12 } },
  },
  yAxis: {
    label: { style: { fontSize: 12 } },
  },
  tooltip: {
    visible: true,
  },
};

const pieChartSpec = {
  type: 'pie',
  data: [
    {
      id: 'pieData',
      values: categoryData,
    },
  ],
  valueField: 'value',
  categoryField: 'category',
  outerRadius: 0.8,
  innerRadius: 0.5,
  label: {
    visible: true,
  },
  tooltip: {
    visible: true,
  },
  legends: {
    visible: true,
    orient: 'bottom' as const,
  },
};

const getApprovalRateTrendData = (stats: ApprovalStatsRecord[]) => {
  return stats
    .slice(-7)
    .map((s) => ({
      date: s.statDate.slice(5),
      rate: s.autoApprovalRate,
    }));
};

const getApprovalDistributionData = (stats: ApprovalStatsRecord[]) => {
  const totalAuto = stats.reduce((sum, s) => sum + s.autoApprovedCount, 0);
  const totalManual = stats.reduce((sum, s) => sum + s.manualTransferCount, 0);
  return [
    { category: '自动审批', value: totalAuto },
    { category: '转人工', value: totalManual },
  ];
};

const getRuleRankingData = (stats: ApprovalStatsRecord[]) => {
  const ruleMap = new Map<string, { ruleName: string; totalCount: number }>();
  stats.forEach((s) => {
    const existing = ruleMap.get(s.ruleCode);
    if (existing) {
      existing.totalCount += s.totalCount;
    } else {
      ruleMap.set(s.ruleCode, { ruleName: s.ruleName, totalCount: s.totalCount });
    }
  });
  return Array.from(ruleMap.entries())
    .map(([_, { ruleName, totalCount }]) => ({ ruleName, count: totalCount }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
};

const getApprovalRateChartSpec = (stats: ApprovalStatsRecord[]) => {
  const data = getApprovalRateTrendData(stats);
  return {
    type: 'area',
    data: [
      {
        id: 'approvalRateData',
        values: data,
      },
    ],
    xField: 'date',
    yField: 'rate',
    area: {
      style: {
        fill: {
          gradient: 'linear',
          x0: 0,
          y0: 0,
          x1: 0,
          y1: 1,
          stops: [
            { offset: 0, color: '#4CAF50' },
            { offset: 1, color: '#4CAF5000' },
          ],
        },
      },
    },
    line: {
      style: {
        stroke: '#4CAF50',
        lineWidth: 2,
      },
    },
    point: {
      style: {
        fill: '#4CAF50',
        size: 4,
      },
    },
    xAxis: {
      label: { style: { fontSize: 12 } },
    },
    yAxis: {
      label: {
        style: { fontSize: 12 },
        formatter: (v: number) => `${v}%`,
      },
      max: 100,
    },
    tooltip: {
      visible: true,
      formatter: (datum: { date: string; rate: number }) => ({
        title: datum.date,
        value: `${datum.rate}%`,
      }),
    },
  };
};

const getApprovalDistributionChartSpec = (stats: ApprovalStatsRecord[]) => {
  const data = getApprovalDistributionData(stats);
  return {
    type: 'pie',
    data: [
      {
        id: 'distributionData',
        values: data,
      },
    ],
    valueField: 'value',
    categoryField: 'category',
    outerRadius: 0.8,
    innerRadius: 0.5,
    label: {
      visible: true,
    },
    tooltip: {
      visible: true,
    },
    legends: {
      visible: true,
      orient: 'bottom' as const,
    },
    colors: ['#4CAF50', '#FF9800'],
  };
};

const getRuleRankingChartSpec = (stats: ApprovalStatsRecord[]) => {
  const data = getRuleRankingData(stats);
  return {
    type: 'bar',
    data: [
      {
        id: 'rankingData',
        values: data,
      },
    ],
    xField: 'count',
    yField: 'ruleName',
    direction: 'horizontal' as const,
    bar: {
      style: {
        fill: '#725AC1',
      },
    },
    xAxis: {
      label: { style: { fontSize: 12 } },
    },
    yAxis: {
      label: { style: { fontSize: 12 } },
    },
    tooltip: {
      visible: true,
    },
  };
};

const getApprovalSummary = (stats: ApprovalStatsRecord[]) => {
  const totalCount = stats.reduce((sum, s) => sum + s.totalCount, 0);
  const autoApprovedCount = stats.reduce((sum, s) => sum + s.autoApprovedCount, 0);
  const manualTransferCount = stats.reduce((sum, s) => sum + s.manualTransferCount, 0);
  const avgApprovalRate =
    totalCount > 0 ? Math.round((autoApprovedCount / totalCount) * 100 * 10) / 10 : 0;

  return {
    totalCount,
    autoApprovedCount,
    manualTransferCount,
    avgApprovalRate,
  };
};

const StatsContent: React.FC<StatsContentProps> = ({
  workflowCount = 128,
  todayExecCount = 1247,
  functionCount = 56,
  successRate = 98.5,
  onNavigateToSpelFunctions,
  approvalStats = [],
  loading = false,
}) => {
  const summary = getApprovalSummary(approvalStats);
  const showMoreStatsPlaceholder = approvalStats.length === 0;

  return (
    <>
      <Space spacing="loose" style={{ marginBottom: 24 }}>
        <Card
          title={<Title heading={5} style={{ margin: 0 }}>自动审批通过率趋势</Title>}
          bordered={false}
          style={{ flex: 2 }}
          bodyStyle={{ padding: '16px 0' }}
        >
          {loading ? (
            <div style={{ height: 200 }}>
              <Skeleton active />
              <Skeleton active style={{ marginTop: 16 }} />
            </div>
          ) : (
            <div style={{ height: 200 }}>
              <VChart
                spec={getApprovalRateChartSpec(approvalStats)}
                style={{ height: '100%', width: '100%' }}
              />
            </div>
          )}
        </Card>

        <Card
          title={<Title heading={6} style={{ margin: 0 }}>审批类型分布</Title>}
          bordered={false}
          style={{ flex: 1 }}
          bodyStyle={{ padding: '16px 0' }}
        >
          {loading ? (
            <div style={{ height: 200 }}>
              <Skeleton active />
            </div>
          ) : (
            <div style={{ height: 200 }}>
              <VChart
                spec={getApprovalDistributionChartSpec(approvalStats)}
                style={{ height: '100%', width: '100%' }}
              />
            </div>
          )}
        </Card>
      </Space>

      {!showMoreStatsPlaceholder && (
        <Card
          title={<Title heading={5} style={{ margin: 0 }}>规则审批排行</Title>}
          bordered={false}
          style={{ marginBottom: 24 }}
          bodyStyle={{ padding: '16px 0' }}
        >
          {loading ? (
            <div style={{ height: 180 }}>
              <Skeleton active />
            </div>
          ) : (
            <div style={{ height: 180 }}>
              <VChart
                spec={getRuleRankingChartSpec(approvalStats)}
                style={{ height: '100%', width: '100%' }}
              />
            </div>
          )}
        </Card>
      )}

      <Card
        title={<Title heading={5} style={{ margin: 0 }}>工作流执行趋势</Title>}
        bordered={false}
        bodyStyle={{ padding: '16px 0' }}
      >
        <div style={{ height: 220 }}>
          <VChart spec={areaChartSpec} style={{ height: '100%', width: '100%' }} />
        </div>
      </Card>

      <Space spacing="loose" style={{ marginTop: 24 }}>
        <Card
          title={
            <Title heading={6} style={{ margin: 0 }}>
              通用函数分布
            </Title>
          }
          bordered={false}
          style={{ flex: 1 }}
          bodyStyle={{ padding: '16px 0' }}
        >
          <div style={{ height: 180 }}>
            <VChart spec={pieChartSpec} style={{ height: '100%', width: '100%' }} />
          </div>
        </Card>

        <Card
          title={
            <Title heading={6} style={{ margin: 0 }}>
              快速统计
            </Title>
          }
          bordered={false}
          style={{ flex: 1 }}
        >
          <Space vertical align="start" spacing="loose">
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
              <Text type="tertiary">总工作流</Text>
              <Text strong>{workflowCount}</Text>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
              <Text type="tertiary">今日执行</Text>
              <Text strong style={{ color: 'var(--semi-color-success)' }}>
                {todayExecCount.toLocaleString()}
              </Text>
            </div>
            <div
              style={{ display: 'flex', justifyContent: 'space-between', width: '100%', cursor: 'pointer' }}
              onClick={onNavigateToSpelFunctions}
            >
              <Text type="tertiary">通用函数</Text>
              <Text strong style={{ color: 'var(--semi-color-primary)' }}>
                {functionCount}
              </Text>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
              <Text type="tertiary">成功率</Text>
              <Text strong style={{ color: 'var(--semi-color-warning)' }}>
                {successRate}%
              </Text>
            </div>
          </Space>
        </Card>

        <Card
          title={
            <Title heading={6} style={{ margin: 0 }}>
              审批统计
            </Title>
          }
          bordered={false}
          style={{ flex: 1 }}
        >
          {loading ? (
            <div style={{ height: 180 }}>
              <Skeleton active />
            </div>
          ) : (
            <Space vertical align="start" spacing="loose">
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                <Text type="tertiary">总审批数</Text>
                <Text strong>{summary.totalCount.toLocaleString()}</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                <Text type="tertiary">自动审批</Text>
                <Text strong style={{ color: 'var(--semi-color-success)' }}>
                  {summary.autoApprovedCount.toLocaleString()}
                </Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                <Text type="tertiary">转人工</Text>
                <Text strong style={{ color: 'var(--semi-color-warning)' }}>
                  {summary.manualTransferCount.toLocaleString()}
                </Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                <Text type="tertiary">平均通过率</Text>
                <Text strong style={{ color: 'var(--semi-color-primary)' }}>
                  {summary.avgApprovalRate}%
                </Text>
              </div>
            </Space>
          )}
        </Card>
      </Space>

      {showMoreStatsPlaceholder && (
        <Card
          title={<Title heading={5} style={{ margin: 0 }}>更多流程统计</Title>}
          bordered={false}
          style={{ marginTop: 24, opacity: 0.6 }}
          bodyStyle={{ padding: '32px', textAlign: 'center' }}
        >
          <Text type="tertiary">
            更多自动化流程统计即将接入，敬请期待...
          </Text>
        </Card>
      )}
    </>
  );
};

export default StatsContent;
