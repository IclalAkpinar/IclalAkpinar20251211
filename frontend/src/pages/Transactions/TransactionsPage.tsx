import React, { useState, useCallback, useEffect } from 'react';
import {
  Card,
  Table,
  Typography,
  Tag,
  Select,
  DatePicker,
  Row,
  Col,
  Space,
  Button,
} from 'antd';
import {
  SwapOutlined,
  ArrowDownOutlined,
  ArrowUpOutlined,
  FilterOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useGet } from '../../hooks';
import { accountService, transactionService } from '../../services';
import { Account, Transaction, PaginatedResponse, TransactionFilter } from '../../models';
import dayjs from 'dayjs';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

export const TransactionsPage: React.FC = () => {
  const [transactions, setTransactions] = useState<PaginatedResponse<Transaction>>({
    items: [],
    totalCount: 0,
    page: 1,
    pageSize: 10,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    accountId: undefined as number | undefined,
    transactionType: undefined as string | undefined,
    dateRange: undefined as [dayjs.Dayjs, dayjs.Dayjs] | undefined,
  });

  // ✅ Service kullanımı
  const { data: accounts } = useGet(() => accountService.getMyAccounts());

  const loadTransactions = useCallback(async (page: number, pageSize: number = 10) => {
    setLoading(true);
    try {
      // ✅ Service kullanımı
      const filter: TransactionFilter = {
        page,
        pageSize,
        accountId: filters.accountId,
        transactionType: filters.transactionType,
        startDate: filters.dateRange?.[0]?.toISOString(),
        endDate: filters.dateRange?.[1]?.toISOString(),
      };
      const data = await transactionService.getMyTransactions(filter);
      setTransactions(data);
    } catch (error) {
      console.error('İşlemler yüklenirken hata:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadTransactions(1);
  }, [loadTransactions]);

  const handleTableChange = (pagination: TablePaginationConfig) => {
    loadTransactions(pagination.current || 1, pagination.pageSize);
  };

  const handleFilter = () => {
    loadTransactions(1);
  };

  const handleReset = () => {
    setFilters({
      accountId: undefined,
      transactionType: undefined,
      dateRange: undefined,
    });
  };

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

  const getTypeText = (type: string) => {
    const texts: Record<string, string> = {
      Transfer: 'Havale',
      Deposit: 'Para Yatırma',
      Withdrawal: 'Para Çekme',
      Payment: 'Ödeme',
    };
    return texts[type] || type;
  };

  const columns: ColumnsType<Transaction> = [
    {
      title: 'İşlem No',
      dataIndex: 'transactionNumber',
      key: 'transactionNumber',
      render: (text) => <Text copyable={{ text }}>{text.slice(-10)}</Text>,
    },
    {
      title: 'Tür',
      key: 'type',
      render: (_, record) => (
        <div className="flex items-center gap-2">
          {getTransactionIcon(record.transactionType)}
          <span>{getTypeText(record.transactionType)}</span>
        </div>
      ),
    },
    {
      title: 'Kaynak Hesap',
      dataIndex: 'sourceAccountNumber',
      key: 'sourceAccountNumber',
      render: (text) => <Text className="text-xs">{text}</Text>,
    },
    {
      title: 'Hedef Hesap',
      dataIndex: 'targetAccountNumber',
      key: 'targetAccountNumber',
      render: (text) => (text ? <Text className="text-xs">{text}</Text> : '-'),
    },
    {
      title: 'Tutar',
      key: 'amount',
      render: (_, record) => (
        <span
          className={`font-semibold ${
            record.transactionType === 'Deposit' ? 'text-green-600' : 'text-red-600'
          }`}
        >
          {record.transactionType === 'Deposit' ? '+' : '-'} {formatCurrency(record.amount)}
        </span>
      ),
    },
    {
      title: 'Açıklama',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      render: (text) => text || '-',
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
      sorter: true,
    },
  ];

  return (
    <div>
      <div className="mb-6">
        <Title level={3} className="!mb-1">
          İşlem Geçmişi
        </Title>
        <Text type="secondary">Tüm hesap hareketlerinizi görüntüleyin</Text>
      </div>

      {/* Filtreler */}
      <Card className="mb-4 shadow-sm border-0">
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={12} md={6}>
            <Select
              placeholder="Hesap Seçin"
              allowClear
              className="w-full"
              value={filters.accountId}
              onChange={(value) => setFilters({ ...filters, accountId: value })}
              options={(accounts || []).map((acc) => ({
                value: acc.id,
                label: acc.accountName,
              }))}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Select
              placeholder="İşlem Türü"
              allowClear
              className="w-full"
              value={filters.transactionType}
              onChange={(value) => setFilters({ ...filters, transactionType: value })}
              options={[
                { value: 'Transfer', label: 'Havale' },
                { value: 'Deposit', label: 'Para Yatırma' },
                { value: 'Withdrawal', label: 'Para Çekme' },
              ]}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <RangePicker
              className="w-full"
              placeholder={['Başlangıç', 'Bitiş']}
              value={filters.dateRange}
              onChange={(dates) =>
                setFilters({
                  ...filters,
                  dateRange: dates as [dayjs.Dayjs, dayjs.Dayjs] | undefined,
                })
              }
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Space>
              <Button type="primary" icon={<FilterOutlined />} onClick={handleFilter}>
                Filtrele
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                Sıfırla
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Tablo */}
      <Card className="shadow-sm border-0">
        <Table
          columns={columns}
          dataSource={transactions.items}
          rowKey="id"
          loading={loading}
          pagination={{
            current: transactions.page,
            pageSize: transactions.pageSize,
            total: transactions.totalCount,
            showSizeChanger: true,
            showTotal: (total) => `Toplam ${total} işlem`,
          }}
          onChange={handleTableChange}
          scroll={{ x: 1000 }}
        />
      </Card>
    </div>
  );
};
