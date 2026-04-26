import React, { useState, useCallback, useEffect } from 'react';
import {
  Card,
  Typography,
  Switch,
  Button,
  Toast,
  Spin,
  Divider,
} from '@douyinfe/semi-ui';
import {
  IconTick,
} from '@douyinfe/semi-icons';
import { settingsApi, SwitchStatus } from '../../../api/settings';

const { Title, Text } = Typography;

const SettingsContent: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [switchStatus, setSwitchStatus] = useState<SwitchStatus | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);

  const fetchSwitchStatus = useCallback(async () => {
    setLoading(true);
    try {
      const response = await settingsApi.getSwitchStatus();
      setSwitchStatus(response.data);
    } catch (err) {
      console.error(err);
      Toast.error('获取开关状态失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSwitchStatus();
  }, [fetchSwitchStatus]);

  const handleToggle = async (switchType: 'autoApproval' | 'idempotency', enabled: boolean) => {
    setUpdating(switchType);
    try {
      if (switchType === 'autoApproval') {
        await settingsApi.setAutoApprovalSwitch(enabled);
      } else {
        await settingsApi.setIdempotencySwitch(enabled);
      }
      Toast.success('设置成功');
      fetchSwitchStatus();
    } catch (err) {
      console.error(err);
      Toast.error('设置失败');
    } finally {
      setUpdating(null);
    }
  };

  const handleCleanLocks = async () => {
    try {
      const result = await settingsApi.cleanExpiredLocks();
      Toast.success(result.data.message);
    } catch (err) {
      console.error(err);
      Toast.error('清理失败');
    }
  };

  if (loading) {
    return (
      <Card bordered={false}>
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin />
        </div>
      </Card>
    );
  }

  return (
    <Card bordered={false}>
      <Title heading={5} style={{ margin: '0 0 24px 0' }}>系统设置</Title>

      <div style={{ maxWidth: 600 }}>
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <Text strong style={{ display: 'block', marginBottom: 4 }}>
                {switchStatus?.autoApproval.name}
              </Text>
              <Text type="tertiary" size="small">
                {switchStatus?.autoApproval.description}
              </Text>
            </div>
            <Switch
              checked={switchStatus?.autoApproval.enabled}
              onChange={(checked) => handleToggle('autoApproval', checked)}
              loading={updating === 'autoApproval'}
              checkedText={<IconTick />}
              uncheckedText={null}
            />
          </div>
        </div>

        <Divider margin="12px 0" />

        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <Text strong style={{ display: 'block', marginBottom: 4 }}>
                {switchStatus?.idempotency.name}
              </Text>
              <Text type="tertiary" size="small">
                {switchStatus?.idempotency.description}
              </Text>
            </div>
            <Switch
              checked={switchStatus?.idempotency.enabled}
              onChange={(checked) => handleToggle('idempotency', checked)}
              loading={updating === 'idempotency'}
              checkedText={<IconTick />}
              uncheckedText={null}
            />
          </div>
        </div>

        <Divider margin="12px 0" />

        <div>
          <Text type="tertiary" size="small" style={{ display: 'block', marginBottom: 8 }}>
            手动清理已过期的幂等性锁记录，释放系统资源
          </Text>
          <Button
            size="small"
            onClick={handleCleanLocks}
          >
            清理过期锁
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default SettingsContent;
