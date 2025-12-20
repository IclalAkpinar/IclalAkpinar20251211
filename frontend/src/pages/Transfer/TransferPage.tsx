import React, { useEffect, useState } from 'react';
import {
  Card,
  Form,
  Input,
  InputNumber,
  Select,
  Button,
  Typography,
  Tabs,
  message,
  Spin,
  Result,
  Descriptions,
} from 'antd';
import {
  SwapOutlined,
  ArrowDownOutlined,
  ArrowUpOutlined,
  CheckCircleOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { useLocation, useNavigate } from 'react-router-dom';
import { useGet, usePost } from '../../hooks';
import { accountService, transactionService } from '../../services';
import { Account, Transaction, TransferRequest, DepositWithdrawRequest } from '../../models';

const { Title, Text } = Typography;

export const TransferPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [targetAccount, setTargetAccount] = useState<Account | null>(null);
  const [searchingTarget, setSearchingTarget] = useState(false);
  const [result, setResult] = useState<Transaction | null>(null);
  const [activeTab, setActiveTab] = useState('transfer');
  const [transferForm] = Form.useForm();
  const [depositForm] = Form.useForm();
  const [withdrawForm] = Form.useForm();

  // ✅ Service kullanımı
  const { data: accountsData, loading } = useGet(() => accountService.getMyAccounts());
  const accounts = (accountsData || []).filter((a) => a.isActive);

  // ✅ Service kullanımı
  const { execute: doTransfer, loading: transferring } = usePost((data: TransferRequest) => 
    transactionService.transfer(data)
  );
  const { execute: doDeposit, loading: depositing } = usePost((data: DepositWithdrawRequest) => 
    transactionService.deposit(data)
  );
  const { execute: doWithdraw, loading: withdrawing } = usePost((data: DepositWithdrawRequest) => 
    transactionService.withdraw(data)
  );

  const submitting = transferring || depositing || withdrawing;

  useEffect(() => {
    // URL state'inden tab ve hesap bilgisi al
    const state = location.state as { type?: string; accountId?: number; sourceAccountId?: number } | null;
    if (state?.type === 'deposit') setActiveTab('deposit');
    if (state?.type === 'withdraw') setActiveTab('withdraw');
    if (state?.accountId) {
      depositForm.setFieldValue('accountId', state.accountId);
      withdrawForm.setFieldValue('accountId', state.accountId);
    }
    if (state?.sourceAccountId) {
      transferForm.setFieldValue('sourceAccountId', state.sourceAccountId);
    }
  }, [location.state, depositForm, withdrawForm, transferForm]);

  const searchTargetAccount = async (accountNumber: string) => {
    if (accountNumber.length < 5) {
      setTargetAccount(null);
      return;
    }
    setSearchingTarget(true);
    try {
      const account = await accountService.searchByAccountNumber(accountNumber);
      setTargetAccount(account);
    } catch {
      setTargetAccount(null);
    } finally {
      setSearchingTarget(false);
    }
  };

  const handleTransfer = async (values: TransferRequest) => {
    const transaction = await doTransfer(values);
    if (transaction) {
      setResult(transaction);
      message.success('Transfer başarılı!');
      transferForm.resetFields();
      setTargetAccount(null);
    } else {
      message.error('Transfer başarısız');
    }
  };

  const handleDeposit = async (values: DepositWithdrawRequest) => {
    const transaction = await doDeposit(values);
    if (transaction) {
      setResult(transaction);
      message.success('Para yatırma başarılı!');
      depositForm.resetFields();
    } else {
      message.error('İşlem başarısız');
    }
  };

  const handleWithdraw = async (values: DepositWithdrawRequest) => {
    const transaction = await doWithdraw(values);
    if (transaction) {
      setResult(transaction);
      message.success('Para çekme başarılı!');
      withdrawForm.resetFields();
    } else {
      message.error('İşlem başarısız');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
    }).format(amount);
  };

  const accountOptions = accounts.map((acc) => ({
    value: acc.id,
    label: `${acc.accountName} - ${formatCurrency(acc.balance)}`,
  }));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spin size="large" />
      </div>
    );
  }

  if (result) {
    return (
      <Card className="max-w-lg mx-auto text-center">
        <Result
          status="success"
          icon={<CheckCircleOutlined className="text-green-500" />}
          title="İşlem Başarılı!"
          subTitle={`İşlem numarası: ${result.transactionNumber}`}
          extra={[
            <Descriptions key="details" column={1} className="text-left mt-4" bordered size="small">
              <Descriptions.Item label="İşlem Türü">{result.transactionType}</Descriptions.Item>
              <Descriptions.Item label="Tutar">{formatCurrency(result.amount)}</Descriptions.Item>
              {result.description && (
                <Descriptions.Item label="Açıklama">{result.description}</Descriptions.Item>
              )}
            </Descriptions>,
            <div key="buttons" className="flex gap-2 justify-center mt-6">
              <Button onClick={() => setResult(null)}>Yeni İşlem</Button>
              <Button type="primary" onClick={() => navigate('/dashboard')}>
                Ana Sayfa
              </Button>
            </div>,
          ]}
        />
      </Card>
    );
  }

  const tabItems = [
    {
      key: 'transfer',
      label: (
        <span className="flex items-center gap-2">
          <SwapOutlined />
          Para Transferi
        </span>
      ),
      children: (
        <Form form={transferForm} layout="vertical" onFinish={handleTransfer} size="large">
          <Form.Item
            name="sourceAccountId"
            label="Gönderen Hesap"
            rules={[{ required: true, message: 'Hesap seçiniz' }]}
          >
            <Select options={accountOptions} placeholder="Hesap seçin" />
          </Form.Item>

          <Form.Item
            name="targetAccountNumber"
            label="Alıcı Hesap Numarası"
            rules={[{ required: true, message: 'Alıcı hesap numarası giriniz' }]}
          >
            <Input
              prefix={<SearchOutlined />}
              placeholder="TR..."
              onChange={(e) => searchTargetAccount(e.target.value)}
              suffix={searchingTarget ? <Spin size="small" /> : null}
            />
          </Form.Item>

          {targetAccount && (
            <Card size="small" className="mb-4 bg-green-50 border-green-200">
              <div className="flex items-center gap-2">
                <CheckCircleOutlined className="text-green-500" />
                <Text strong>{targetAccount.ownerName}</Text>
              </div>
              <Text type="secondary" className="text-sm">
                {targetAccount.accountNumber}
              </Text>
            </Card>
          )}

          <Form.Item
            name="amount"
            label="Tutar"
            rules={[
              { required: true, message: 'Tutar giriniz' },
              { type: 'number', min: 0.01, message: 'Tutar 0\'dan büyük olmalı' },
            ]}
          >
            <InputNumber
              className="w-full"
              placeholder="0.00"
              prefix="₺"
              precision={2}
              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            />
          </Form.Item>

          <Form.Item name="description" label="Açıklama (Opsiyonel)">
            <Input.TextArea rows={2} placeholder="Transfer açıklaması" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={submitting} block icon={<SwapOutlined />}>
              Transfer Yap
            </Button>
          </Form.Item>
        </Form>
      ),
    },
    {
      key: 'deposit',
      label: (
        <span className="flex items-center gap-2">
          <ArrowDownOutlined />
          Para Yatır
        </span>
      ),
      children: (
        <Form form={depositForm} layout="vertical" onFinish={handleDeposit} size="large">
          <Form.Item
            name="accountId"
            label="Hesap"
            rules={[{ required: true, message: 'Hesap seçiniz' }]}
          >
            <Select options={accountOptions} placeholder="Hesap seçin" />
          </Form.Item>

          <Form.Item
            name="amount"
            label="Tutar"
            rules={[
              { required: true, message: 'Tutar giriniz' },
              { type: 'number', min: 0.01, message: 'Tutar 0\'dan büyük olmalı' },
            ]}
          >
            <InputNumber
              className="w-full"
              placeholder="0.00"
              prefix="₺"
              precision={2}
              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            />
          </Form.Item>

          <Form.Item name="description" label="Açıklama (Opsiyonel)">
            <Input.TextArea rows={2} placeholder="Yatırma açıklaması" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={submitting} block icon={<ArrowDownOutlined />}>
              Para Yatır
            </Button>
          </Form.Item>
        </Form>
      ),
    },
    {
      key: 'withdraw',
      label: (
        <span className="flex items-center gap-2">
          <ArrowUpOutlined />
          Para Çek
        </span>
      ),
      children: (
        <Form form={withdrawForm} layout="vertical" onFinish={handleWithdraw} size="large">
          <Form.Item
            name="accountId"
            label="Hesap"
            rules={[{ required: true, message: 'Hesap seçiniz' }]}
          >
            <Select options={accountOptions} placeholder="Hesap seçin" />
          </Form.Item>

          <Form.Item
            name="amount"
            label="Tutar"
            rules={[
              { required: true, message: 'Tutar giriniz' },
              { type: 'number', min: 0.01, message: 'Tutar 0\'dan büyük olmalı' },
            ]}
          >
            <InputNumber
              className="w-full"
              placeholder="0.00"
              prefix="₺"
              precision={2}
              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            />
          </Form.Item>

          <Form.Item name="description" label="Açıklama (Opsiyonel)">
            <Input.TextArea rows={2} placeholder="Çekme açıklaması" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={submitting} block danger icon={<ArrowUpOutlined />}>
              Para Çek
            </Button>
          </Form.Item>
        </Form>
      ),
    },
  ];

  return (
    <div className="max-w-xl mx-auto">
      <div className="mb-6">
        <Title level={3} className="!mb-1">
          Para İşlemleri
        </Title>
        <Text type="secondary">Transfer yapın veya hesabınıza para yatırın/çekin</Text>
      </div>

      <Card className="shadow-sm border-0">
        <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} />
      </Card>
    </div>
  );
};
