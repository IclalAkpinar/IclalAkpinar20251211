import React from 'react';
import {
  Card,
  Row,
  Col,
  Typography,
  Tag,
  Spin,
  Table,
  Button,
  Descriptions,
  Statistic,
  Empty,
  Alert,
} from 'antd';
import {
  ArrowLeftOutlined,
  SwapOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  BankOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useGet } from '../../hooks';
import { accountService } from '../../services';
import { AccountDetail, Transaction } from '../../models';
import dayjs from 'dayjs';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;

export const AccountDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // ✅ Service kullanımı
  const { 
    data: account, 
    loading, 
    error, 
    refetch 
  } = useGet(async () => {
    if (!id) throw new Error('Account ID required');
    return accountService.getAccountDetail(parseInt(id));
  }, { autoFetch: !!id, deps: [id] });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
    }).format(amount);
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'Transfer':
        return <SwapOutlined className="text-blue-500" />;
      case 'Deposit':
        return <ArrowDownOutlined className="text-green-500" />;
      case 'Withdrawal':
        return <ArrowUpOutlined className="text-red-500" />;
      default:
        return <SwapOutlined className="text-gray-500" />;
    }
  };

  const getStatusTag = (status: string) => {
    const config: Record<string, { color: string; text: string }> = {
      Completed: { color: 'success', text: 'Tamamlandı' },
      Pending: { color: 'processing', text: 'Beklemede' },
      Failed: { color: 'error', text: 'Başarısız' },
      Cancelled: { color: 'default', text: 'İptal' },
    };
    const { color, text } = config[status] || { color: 'default', text: status };
    return <Tag color={color}>{text}</Tag>;
  };

  const columns: ColumnsType<Transaction> = [
    {
      title: 'İşlem',
      key: 'type',
      render: (_, record) => (
        <div className="flex items-center gap-2">
          {getTransactionIcon(record.transactionType)}
          <span>{record.transactionType}</span>
        </div>
      ),
    },
    {
      title: 'Açıklama',
      dataIndex: 'description',
      key: 'description',
      render: (text) => text || '-',
    },
    {
      title: 'Tutar',
      key: 'amount',
      render: (_, record) => {
        const isIncoming =
          record.transactionType === 'Deposit' ||
          (record.transactionType === 'Transfer' && record.targetAccountId === account?.id);
        return (
          <span className={isIncoming ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
            {isIncoming ? '+' : '-'} {formatCurrency(record.amount)}
          </span>
        );
      },
    },
    {
      title: 'Durum',
      dataIndex: 'status',
      key: 'status',
      render: (status) => getStatusTag(status),
    },
    {
      title: 'Tarih',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date) => dayjs(date).format('DD.MM.YYYY HH:mm'),
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert
        message="Hata"
        description={error}
        type="error"
        action={<Button onClick={refetch} icon={<ReloadOutlined />}>Tekrar Dene</Button>}
      />
    );
  }

  if (!account) {
    return (
      <Card>
        <Empty description="Hesap bulunamadı" />
        <div className="text-center mt-4">
          <Button onClick={() => navigate('/accounts')}>Hesaplara Dön</Button>
        </div>
      </Card>
    );
  }

  return (
    <div>
      <Button
        type="link"
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate('/accounts')}
        className="mb-4 p-0"
      >
        Hesaplara Dön
      </Button>

      {/* Hesap Bilgileri */}
      <Card className="mb-6 border-0 shadow-sm">
        <Row gutter={[24, 24]} align="middle">
          <Col xs={24} lg={6}>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                <BankOutlined className="text-white text-3xl" />
              </div>
              <div>
                <Title level={4} className="!mb-0">
                  {account.accountName}
                </Title>
                <Text type="secondary" copyable>
                  {account.accountNumber}
                </Text>
              </div>
            </div>
          </Col>
          <Col xs={24} lg={6}>
            <Statistic
              title="Mevcut Bakiye"
              value={account.balance}
              precision={2}
              suffix="₺"
              valueStyle={{ color: '#1890ff', fontSize: '28px' }}
            />
          </Col>
          <Col xs={24} lg={6}>
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Hesap Türü">
                <Tag color="blue">{account.accountType}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Para Birimi">{account.currency}</Descriptions.Item>
            </Descriptions>
          </Col>
          <Col xs={24} lg={6}>
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Durum">
                <Tag color={account.isActive ? 'success' : 'error'}>
                  {account.isActive ? 'Aktif' : 'Pasif'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Açılış Tarihi">
                {dayjs(account.createdAt).format('DD.MM.YYYY')}
              </Descriptions.Item>
            </Descriptions>
          </Col>
        </Row>
      </Card>

      {/* Hızlı İşlemler */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={8}>
          <Button
            type="primary"
            icon={<SwapOutlined />}
            block
            size="large"
            onClick={() => navigate('/transfer', { state: { sourceAccountId: account.id } })}
          >
            Transfer
          </Button>
        </Col>
        <Col xs={8}>
          <Button
            icon={<ArrowDownOutlined />}
            block
            size="large"
            onClick={() => navigate('/transfer', { state: { type: 'deposit', accountId: account.id } })}
          >
            Para Yatır
          </Button>
        </Col>
        <Col xs={8}>
          <Button
            icon={<ArrowUpOutlined />}
            block
            size="large"
            onClick={() => navigate('/transfer', { state: { type: 'withdraw', accountId: account.id } })}
          >
            Para Çek
          </Button>
        </Col>
      </Row>

      {/* Son İşlemler */}
      <Card
        title="Son Hesap Hareketleri"
        className="border-0 shadow-sm"
        extra={
          <Button type="link" onClick={() => navigate('/transactions')}>
            Tüm İşlemler
          </Button>
        }
      >
        <Table
          columns={columns}
          dataSource={account.recentTransactions}
          rowKey="id"
          pagination={false}
          locale={{ emptyText: 'Bu hesapta henüz işlem yapılmamış' }}
        />
      </Card>
    </div>
  );
};
