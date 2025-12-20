import React from 'react';
import { Card, Row, Col, Statistic, Typography, List, Tag, Spin, Empty, Button } from 'antd';
import {
  WalletOutlined,
  BankOutlined,
  SwapOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  PlusOutlined,
  HistoryOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth, useGet } from '../../hooks';
import { accountService, transactionService } from '../../services';
import { Account, Transaction, PaginatedResponse, TransactionFilter } from '../../models';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // ✅ Service kullanımı
  const { data: accounts, loading: accountsLoading } = useGet(() => accountService.getMyAccounts());
  const { data: transactionsData, loading: transactionsLoading } = useGet(async () => {
    const filter: TransactionFilter = { page: 1, pageSize: 5 };
    return transactionService.getMyTransactions(filter);
  });

  const loading = accountsLoading || transactionsLoading;
  const transactions = transactionsData?.items || [];
  const totalBalance = (accounts || []).reduce((sum, acc) => sum + acc.balance, 0);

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'success';
      case 'Pending':
        return 'processing';
      case 'Failed':
        return 'error';
      case 'Cancelled':
        return 'default';
      default:
        return 'default';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div>
      {/* Hoşgeldin mesajı */}
      <div className="mb-6">
        <Title level={3} className="!mb-1">
          Hoş geldiniz, {user?.firstName}! 👋
        </Title>
        <Text type="secondary">
          İşte finansal durumunuzun özeti
        </Text>
      </div>

      {/* İstatistik kartları */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={12} lg={8}>
          <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <Statistic
              title="Toplam Bakiye"
              value={totalBalance}
              precision={2}
              prefix={<WalletOutlined className="text-blue-500" />}
              suffix="₺"
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <Statistic
              title="Aktif Hesap Sayısı"
              value={(accounts || []).filter(a => a.isActive).length}
              prefix={<BankOutlined className="text-green-500" />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <Statistic
              title="Bu Ay İşlem"
              value={transactions.length}
              prefix={<SwapOutlined className="text-purple-500" />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        {/* Hesaplar */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <div className="flex items-center justify-between">
                <span>Hesaplarım</span>
                <Button
                  type="primary"
                  size="small"
                  icon={<PlusOutlined />}
                  onClick={() => navigate('/accounts')}
                >
                  Yeni Hesap
                </Button>
              </div>
            }
            className="border-0 shadow-sm"
          >
            {!accounts || accounts.length === 0 ? (
              <Empty
                description="Henüz hesabınız yok"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              >
                <Button type="primary" onClick={() => navigate('/accounts')}>
                  Hesap Oluştur
                </Button>
              </Empty>
            ) : (
              <List
                dataSource={accounts.slice(0, 4)}
                renderItem={(account) => (
                  <List.Item
                    className="cursor-pointer hover:bg-gray-50 rounded-lg px-2 -mx-2 transition-colors"
                    onClick={() => navigate(`/accounts/${account.id}`)}
                  >
                    <List.Item.Meta
                      avatar={
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <BankOutlined className="text-blue-600" />
                        </div>
                      }
                      title={account.accountName}
                      description={
                        <span className="text-xs text-gray-400">
                          {account.accountNumber}
                        </span>
                      }
                    />
                    <div className="text-right">
                      <div className="font-semibold text-gray-800">
                        {formatCurrency(account.balance)}
                      </div>
                      <Tag color={account.isActive ? 'green' : 'red'} className="m-0 text-xs">
                        {account.accountType}
                      </Tag>
                    </div>
                  </List.Item>
                )}
              />
            )}
            {accounts && accounts.length > 4 && (
              <Button type="link" block onClick={() => navigate('/accounts')}>
                Tüm Hesapları Gör ({accounts.length})
              </Button>
            )}
          </Card>
        </Col>

        {/* Son İşlemler */}
        <Col xs={24} lg={12}>
          <Card
            title="Son İşlemler"
            extra={
              <Button type="link" onClick={() => navigate('/transactions')}>
                Tümünü Gör
              </Button>
            }
            className="border-0 shadow-sm"
          >
            {transactions.length === 0 ? (
              <Empty
                description="Henüz işlem yapılmamış"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            ) : (
              <List
                dataSource={transactions}
                renderItem={(transaction) => (
                  <List.Item>
                    <List.Item.Meta
                      avatar={
                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                          {getTransactionIcon(transaction.transactionType)}
                        </div>
                      }
                      title={
                        <div className="flex items-center gap-2">
                          <span>{transaction.description || transaction.transactionType}</span>
                          <Tag color={getStatusColor(transaction.status)} className="text-xs">
                            {transaction.status === 'Completed' ? 'Tamamlandı' : transaction.status}
                          </Tag>
                        </div>
                      }
                      description={
                        <span className="text-xs text-gray-400">
                          {dayjs(transaction.createdAt).format('DD MMM YYYY, HH:mm')}
                        </span>
                      }
                    />
                    <div
                      className={`font-semibold ${
                        transaction.transactionType === 'Deposit' || 
                        (transaction.transactionType === 'Transfer' && transaction.targetAccountId)
                          ? 'text-green-600'
                          : 'text-red-600'
                      }`}
                    >
                      {transaction.transactionType === 'Deposit' ? '+' : '-'}
                      {formatCurrency(transaction.amount)}
                    </div>
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>
      </Row>

      {/* Hızlı İşlemler */}
      <Card title="Hızlı İşlemler" className="mt-4 border-0 shadow-sm">
        <Row gutter={[16, 16]}>
          <Col xs={12} sm={6}>
            <Button
              type="default"
              size="large"
              icon={<SwapOutlined />}
              block
              className="h-20 flex flex-col items-center justify-center"
              onClick={() => navigate('/transfer')}
            >
              <span className="mt-1">Para Transferi</span>
            </Button>
          </Col>
          <Col xs={12} sm={6}>
            <Button
              type="default"
              size="large"
              icon={<ArrowDownOutlined />}
              block
              className="h-20 flex flex-col items-center justify-center"
              onClick={() => navigate('/transfer', { state: { type: 'deposit' } })}
            >
              <span className="mt-1">Para Yatır</span>
            </Button>
          </Col>
          <Col xs={12} sm={6}>
            <Button
              type="default"
              size="large"
              icon={<ArrowUpOutlined />}
              block
              className="h-20 flex flex-col items-center justify-center"
              onClick={() => navigate('/transfer', { state: { type: 'withdraw' } })}
            >
              <span className="mt-1">Para Çek</span>
            </Button>
          </Col>
          <Col xs={12} sm={6}>
            <Button
              type="default"
              size="large"
              icon={<HistoryOutlined />}
              block
              className="h-20 flex flex-col items-center justify-center"
              onClick={() => navigate('/transactions')}
            >
              <span className="mt-1">İşlem Geçmişi</span>
            </Button>
          </Col>
        </Row>
      </Card>
    </div>
  );
};
