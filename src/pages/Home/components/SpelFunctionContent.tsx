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
  Form,
  Toast,
  Tooltip,
} from '@douyinfe/semi-ui';
import {
  IconPlus,
  IconEdit,
  IconDelete,
  IconSearch,
} from '@douyinfe/semi-icons';
import { spelFunctionApi, SpelFunctionRequest } from '../../../api/spelFunction';
import type { SpelFunction } from '../../../types';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const SpelFunctionContent: React.FC = () => {
  const [functions, setFunctions] = useState<SpelFunction[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingFunction, setEditingFunction] = useState<SpelFunction | null>(null);
  const [formApi] = Form.useForm();

  const fetchFunctions = useCallback(async () => {
    setLoading(true);
    try {
      const response = await spelFunctionApi.list();
      setFunctions(response.data);
    } catch (err) {
      console.error(err);
      Toast.error('获取通用函数列表失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFunctions();
  }, [fetchFunctions]);

  useEffect(() => {
    if (editingFunction) {
      formApi.setValues({
        code: editingFunction.code,
        name: editingFunction.name,
        category: editingFunction.category,
        descr: editingFunction.descr,
        ruleExpre: editingFunction.ruleExpre,
      });
    } else {
      formApi.reset();
    }
  }, [editingFunction, formApi]);

  const handleCreate = () => {
    setEditingFunction(null);
    formApi.reset();
    setModalVisible(true);
  };

  const handleEdit = (record: SpelFunction) => {
    setEditingFunction(record);
    setModalVisible(true);
  };

  const handleDelete = (record: SpelFunction) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除通用函数 "${record.name}" 吗？`,
      onOk: async () => {
        try {
          await spelFunctionApi.delete(record.id);
          Toast.success('删除成功');
          fetchFunctions();
        } catch (err) {
          console.error(err);
          Toast.error('删除失败');
        }
      },
    });
  };

  const handleSubmit = async (values: SpelFunctionRequest) => {
    try {
      if (editingFunction) {
        await spelFunctionApi.update({
          id: editingFunction.id,
          ...values,
        });
        Toast.success('更新成功');
      } else {
        await spelFunctionApi.add(values);
        Toast.success('新增成功');
      }
      setModalVisible(false);
      fetchFunctions();
    } catch (err) {
      console.error(err);
      Toast.error(editingFunction ? '更新失败' : '新增失败');
    }
  };

  const filteredFunctions = functions.filter(
    (fn) =>
      fn.name.toLowerCase().includes(searchText.toLowerCase()) ||
      fn.code.toLowerCase().includes(searchText.toLowerCase()) ||
      fn.category.toLowerCase().includes(searchText.toLowerCase())
  );

  const columns = [
    {
      title: '函数名称',
      dataIndex: 'name',
      key: 'name',
      width: 150,
    },
    {
      title: '函数编码',
      dataIndex: 'code',
      key: 'code',
      width: 150,
      render: (code: string) => (
        <Text code style={{ fontSize: 12 }}>{code}</Text>
      ),
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 120,
      render: (category: string) => (
        <Tag color="blue" size="small">{category}</Tag>
      ),
    },
    {
      title: '描述',
      dataIndex: 'descr',
      key: 'descr',
      ellipsis: true,
      render: (descr: string) => (
        <Tooltip content={descr}>
          <Text type="secondary" size="small">
            {descr || '无描述'}
          </Text>
        </Tooltip>
      ),
    },
    {
      title: 'SPEL表达式',
      dataIndex: 'ruleExpre',
      key: 'ruleExpre',
      width: 250,
      ellipsis: true,
      render: (expr: string) => (
        <Tooltip content={expr}>
          <Text code style={{ fontSize: 11 }}>{expr}</Text>
        </Tooltip>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 160,
      render: (time: string) => (
        <Text type="secondary" size="small">
          {dayjs(time).format('YYYY-MM-DD HH:mm')}
        </Text>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_: unknown, record: SpelFunction) => (
        <Space>
          <Tooltip content="编辑">
            <Button
              theme="borderless"
              icon={<IconEdit />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip content="删除">
            <Button
              theme="borderless"
              type="danger"
              icon={<IconDelete />}
              onClick={() => handleDelete(record)}
            />
          </Tooltip>
        </Space>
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
              通用函数维护
            </Title>
            <Space>
              <Input
                placeholder="搜索函数名称、编码或分类..."
                prefix={<IconSearch />}
                value={searchText}
                onChange={(value) => setSearchText(value)}
                style={{ width: 300 }}
                showClear
              />
              <Button theme="solid" type="primary" icon={<IconPlus />} onClick={handleCreate}>
                新增函数
              </Button>
            </Space>
          </div>
        }
        bordered={false}
        bodyStyle={{ padding: 0 }}
      >
        <Table
          columns={columns}
          dataSource={filteredFunctions}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            formatPageText: (pageInfo) => `共 ${pageInfo?.total ?? 0} 条函数`,
          }}
        />
      </Card>

      <Modal
        title={editingFunction ? '编辑通用函数' : '新增通用函数'}
        visible={modalVisible}
        onOk={() => formApi.submitForm()}
        onCancel={() => setModalVisible(false)}
        okText="确定"
        cancelText="取消"
        centered
        width={600}
      >
        <Form
          form={formApi}
          onSubmit={handleSubmit}
          layout="vertical"
          style={{ marginTop: 16 }}
        >
          <Form.Input
            field="code"
            label="函数编码"
            rules={[
              { required: true, message: '请输入函数编码' },
              { pattern: /^[a-zA-Z][a-zA-Z0-9_]*$/, message: '编码须以字母开头，只包含字母、数字和下划线' }
            ]}
            placeholder="例如: stringHelper"
            disabled={!!editingFunction}
          />
          <Form.Input
            field="name"
            label="函数名称"
            rules={[{ required: true, message: '请输入函数名称' }]}
            placeholder="例如: 字符串处理工具"
          />
          <Form.Input
            field="category"
            label="分类"
            rules={[{ required: true, message: '请输入分类' }]}
            placeholder="例如: StringUtil、DateUtil"
          />
          <Form.TextArea
            field="descr"
            label="函数描述"
            placeholder="请输入函数描述"
            rows={2}
          />
          <Form.TextArea
            field="ruleExpre"
            label="SPEL表达式"
            rules={[{ required: true, message: '请输入SPEL表达式' }]}
            placeholder="例如: #str.replace('old', 'new')"
            rows={3}
            style={{ fontFamily: 'monospace' }}
          />
        </Form>
      </Modal>
    </>
  );
};

export default SpelFunctionContent;
