import React, { useState, useCallback, useEffect } from 'react';
import {
  Card,
  Tabs,
  Table,
  Typography,
  Tag,
  Button,
  Popconfirm,
  message,
  Statistic,
  Row,
  Col,
  Space,
  Avatar,
} from 'antd';
import {
  UserOutlined,
  BankOutlined,
  SwapOutlined,
  StopOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useGet } from '../../hooks';
import { authService, accountService, transactionService } from '../../services';
import { User, Account, Transaction, PaginatedResponse, TransactionFilter } from '../../models';
import dayjs from 'dayjs';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';

const { Title, Text } = Typography;

export const AdminPage: React.FC = () => {
  const [transactions, setTransactions] = useState<PaginatedResponse<Transaction>>({
    items: [],
    totalCount: 0,
    page: 1,
    pageSize: 10,
    totalPages: 0,
  });
  const [transactionsLoading, setTransactionsLoading] = useState(true);

  // ✅ Service kullanımı
  const { data: users, loading: usersLoading, refetch: refetchUsers } = useGet(() => authService.getAllUsers());
  const { data: accounts, loading: accountsLoading, refetch: refetchAccounts } = useGet(() => accountService.getAllAccounts());

  // ✅ Service kullanımı
  const loadTransactions = useCallback(async (page: number) => {
    setTransactionsLoading(true);
    try {
      const filter: TransactionFilter = { page, pageSize: 10 };
      const data = await transactionService.getAllTransactions(filter);
      setTransactions(data);
    } catch (error) {
      console.error('İşlemler yüklenirken hata:', error);
    } finally {
      setTransactionsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTransactions(1);
  }, [loadTransactions]);

  const handleRefreshAll = () => {
    refetchUsers();
    refetchAccounts();
    loadTransactions(1);
  };

  // ✅ Service kullanımı - doğrudan service çağır (usePut gereksiz, tek seferlik işlem)
  const handleToggleUserStatus = async (userId: number) => {
    try {
      await authService.toggleUserStatus(userId);
      message.success('Kullanıcı durumu güncellendi');
      refetchUsers();
    } catch {
      message.error('İşlem başarısız');
    }
  };

  const handleToggleAccountStatus = async (accountId: number) => {
    try {
      await accountService.toggleAccountStatus(accountId);
      message.success('Hesap durumu güncellendi');
      refetchAccounts();
    } catch {
      message.error('İşlem başarısız');
    }
  };

  const handleCancelTransaction = async (transactionId: number) => {
    try {
      await transactionService.cancelTransaction(transactionId);
      message.success('İşlem iptal edildi');
      loadTransactions(transactions.page);
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      message.error(err.response?.data?.message || 'İşlem iptal edilemedi');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
    }).format(amount);
  };

  const userColumns: ColumnsType<User> = [
    {
      title: 'Kullanıcı',
      key: 'user',
      render: (_, record) => (
        <div className="flex items-center gap-3">
          <Avatar icon={<UserOutlined />} className={record.role === 'Admin' ? 'bg-gold-500' : 'bg-blue-500'} />
          <div>
            <div className="font-medium">{record.fullName}</div>
            <Text type="secondary" className="text-xs">{record.email}</Text>
          </div>
        </div>
      ),
    },
    {
      title: 'TCKN',
      dataIndex: 'tckn',
      key: 'tckn',
    },
    {
      title: 'Rol',
      dataIndex: 'role',
      key: 'role',
      render: (role) => (
        <Tag color={role === 'Admin' ? 'gold' : 'blue'}>
          {role === 'Admin' ? 'Yönetici' : 'Kullanıcı'}
        </Tag>
      ),
    },
    {
      title: 'Durum',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive) => (
        <Tag color={isActive ? 'success' : 'error'}>
          {isActive ? 'Aktif' : 'Pasif'}
        </Tag>
      ),
    },
    {
      title: 'Kayıt Tarihi',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date) => dayjs(date).format('DD.MM.YYYY'),
    },
    {
      title: 'İşlem',
      key: 'action',
      render: (_, record) => (
        <Popconfirm
          title={`Kullanıcıyı ${record.isActive ? 'pasife almak' : 'aktif etmek'} istiyor musunuz?`}
          onConfirm={() => handleToggleUserStatus(record.id)}
          okText="Evet"
          cancelText="Hayır"
        >
          <Button
            type="text"
            size="small"
            danger={record.isActive}
            icon={record.isActive ? <StopOutlined /> : <CheckCircleOutlined />}
          >
            {record.isActive ? 'Pasife Al' : 'Aktif Et'}
          </Button>
        </Popconfirm>
      ),
    },
  ];

  const accountColumns: ColumnsType<Account> = [
    {
      title: 'Hesap',
      key: 'account',
      render: (_, record) => (
        <div>
          <div className="font-medium">{record.accountName}</div>
          <Text type="secondary" className="text-xs">{record.accountNumber}</Text>
        </div>
      ),
    },
    {
      title: 'Sahibi',
      dataIndex: 'ownerName',
      key: 'ownerName',
    },
    {
      title: 'Tür',
      dataIndex: 'accountType',
      key: 'accountType',
      render: (type) => <Tag color="blue">{type}</Tag>,
    },
    {
      title: 'Bakiye',
      dataIndex: 'balance',
      key: 'balance',
      render: (balance) => <span className="font-semibold">{formatCurrency(balance)}</span>,
    },
    {
      title: 'Durum',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive) => (
        <Tag color={isActive ? 'success' : 'error'}>
          {isActive ? 'Aktif' : 'Pasif'}
        </Tag>
      ),
    },
    {
      title: 'İşlem',
      key: 'action',
      render: (_, record) => (
        <Popconfirm
          title={`Hesabı ${record.isActive ? 'pasife almak' : 'aktif etmek'} istiyor musunuz?`}
          onConfirm={() => handleToggleAccountStatus(record.id)}
          okText="Evet"
          cancelText="Hayır"
        >
          <Button
            type="text"
            size="small"
            danger={record.isActive}
            icon={record.isActive ? <StopOutlined /> : <CheckCircleOutlined />}
          >
            {record.isActive ? 'Pasife Al' : 'Aktif Et'}
          </Button>
        </Popconfirm>
      ),
    },
  ];

  const transactionColumns: ColumnsType<Transaction> = [
    {
      title: 'İşlem No',
      dataIndex: 'transactionNumber',
      key: 'transactionNumber',
      render: (text) => <Text className="text-xs">{text}</Text>,
    },
    {
      title: 'Tür',
      dataIndex: 'transactionType',
      key: 'transactionType',
      render: (type) => {
        const config: Record<string, { color: string; text: string }> = {
          Transfer: { color: 'blue', text: 'Havale' },
          Deposit: { color: 'green', text: 'Yatırma' },
          Withdrawal: { color: 'red', text: 'Çekme' },
        };
        const { color, text } = config[type] || { color: 'default', text: type };
        return <Tag color={color}>{text}</Tag>;
      },
    },
    {
      title: 'Kaynak',
      dataIndex: 'sourceAccountNumber',
      key: 'sourceAccountNumber',
      render: (text) => <Text className="text-xs">{text}</Text>,
    },
    {
      title: 'Hedef',
      dataIndex: 'targetAccountNumber',
      key: 'targetAccountNumber',
      render: (text) => text ? <Text className="text-xs">{text}</Text> : '-',
    },
    {
      title: 'Tutar',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount) => <span className="font-semibold">{formatCurrency(amount)}</span>,
    },
    {
      title: 'Durum',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const config: Record<string, { color: string; text: string }> = {
          Completed: { color: 'success', text: 'Tamamlandı' },
          Pending: { color: 'processing', text: 'Beklemede' },
          Failed: { color: 'error', text: 'Başarısız' },
          Cancelled: { color: 'default', text: 'İptal' },
        };
        const { color, text } = config[status] || { color: 'default', text: status };
        return <Tag color={color}>{text}</Tag>;
      },
    },
    {
      title: 'Tarih',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date) => dayjs(date).format('DD.MM.YYYY HH:mm'),
    },
    {
      title: 'İşlem',
      key: 'action',
      render: (_, record) => (
        record.status === 'Completed' && (
          <Popconfirm
            title="Bu işlemi iptal etmek istiyor musunuz?"
            description="Bakiyeler geri alınacaktır"
            onConfirm={() => handleCancelTransaction(record.id)}
            okText="Evet"
            cancelText="Hayır"
          >
            <Button type="text" size="small" danger icon={<CloseCircleOutlined />}>
              İptal Et
            </Button>
          </Popconfirm>
        )
      ),
    },
  ];

  const totalBalance = (accounts || []).reduce((sum, acc) => sum + acc.balance, 0);

  const tabItems = [
    {
      key: 'users',
      label: (
        <span className="flex items-center gap-2">
          <UserOutlined />
          Kullanıcılar ({(users || []).length})
        </span>
      ),
      children: (
        <Table
          columns={userColumns}
          dataSource={users || []}
          rowKey="id"
          loading={usersLoading}
          pagination={{ pageSize: 10 }}
        />
      ),
    },
    {
      key: 'accounts',
      label: (
        <span className="flex items-center gap-2">
          <BankOutlined />
          Hesaplar ({(accounts || []).length})
        </span>
      ),
      children: (
        <Table
          columns={accountColumns}
          dataSource={accounts || []}
          rowKey="id"
          loading={accountsLoading}
          pagination={{ pageSize: 10 }}
        />
      ),
    },
    {
      key: 'transactions',
      label: (
        <span className="flex items-center gap-2">
          <SwapOutlined />
          İşlemler ({transactions.totalCount})
        </span>
      ),
      children: (
        <Table
          columns={transactionColumns}
          dataSource={transactions.items}
          rowKey="id"
          loading={transactionsLoading}
          pagination={{
            current: transactions.page,
            pageSize: transactions.pageSize,
            total: transactions.totalCount,
          }}
          onChange={(pagination: TablePaginationConfig) => loadTransactions(pagination.current || 1)}
          scroll={{ x: 1200 }}
        />
      ),
    },
  ];

  return (
    <div>
      <div className="mb-6">
        <Title level={3} className="!mb-1">
          Admin Paneli
        </Title>
        <Text type="secondary">Sistem yönetimi ve izleme</Text>
      </div>

      {/* İstatistikler */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={8}>
          <Card className="shadow-sm border-0">
            <Statistic
              title="Toplam Kullanıcı"
              value={(users || []).length}
              prefix={<UserOutlined className="text-blue-500" />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="shadow-sm border-0">
            <Statistic
              title="Toplam Hesap"
              value={(accounts || []).length}
              prefix={<BankOutlined className="text-green-500" />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="shadow-sm border-0">
            <Statistic
              title="Toplam Bakiye"
              value={totalBalance}
              precision={2}
              prefix="₺"
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Tablolar */}
      <Card className="shadow-sm border-0">
        <Space className="mb-4">
          <Button onClick={handleRefreshAll} icon={<ReloadOutlined />}>
            Verileri Yenile
          </Button>
        </Space>
        <Tabs items={tabItems} />
      </Card>
    </div>
  );
};
