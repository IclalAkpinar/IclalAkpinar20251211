import React, { useState } from 'react';
import {
  Card,
  Row,
  Col,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Typography,
  Tag,
  Spin,
  Empty,
  Popconfirm,
  Alert,
} from 'antd';
import {
  PlusOutlined,
  BankOutlined,
  EyeOutlined,
  StopOutlined,
  CheckCircleOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useGet, usePost } from '../../hooks';
import { accountService } from '../../services';
import { CreateAccountRequest, Account } from '../../models';
import { message } from 'antd';

const { Title, Text } = Typography;

const accountTypes = [
  { value: 0, label: 'Vadesiz Hesap', color: 'blue' },
  { value: 1, label: 'Vadeli Hesap', color: 'green' },
  { value: 2, label: 'Birikim Hesabı', color: 'purple' },
  { value: 3, label: 'Yatırım Hesabı', color: 'gold' },
];

export const AccountsPage: React.FC = () => {
  const navigate = useNavigate();
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();

  // ✅ STANDART: Service fonksiyonunu hook'a geç
  const { data: accounts, loading, error, refetch } = useGet(() => accountService.getMyAccounts());
  const { execute: createAccount, loading: creating } = usePost((data: CreateAccountRequest) => 
    accountService.createAccount(data)
  );

  const handleCreateAccount = async (values: CreateAccountRequest) => {
    const result = await createAccount(values);
    if (result) {
      message.success('Hesap başarıyla oluşturuldu');
      setModalVisible(false);
      form.resetFields();
      refetch(); // Listeyi yenile
    } else {
      message.error('Hesap oluşturulamadı');
    }
  };

  const handleToggleStatus = async (accountId: number) => {
    try {
      await accountService.toggleAccountStatus(accountId);
      message.success('Hesap durumu güncellendi');
      refetch();
    } catch {
      message.error('Hesap durumu değiştirilemedi');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
    }).format(amount);
  };

  const getAccountTypeColor = (type: string) => {
    const found = accountTypes.find((t) => t.label.includes(type) || type.includes(t.label.split(' ')[0]));
    return found?.color || 'default';
  };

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

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <Title level={3} className="!mb-1">
            Hesaplarım
          </Title>
          <Text type="secondary">
            Tüm banka hesaplarınızı buradan yönetin
          </Text>
        </div>
        <div className="flex gap-2">
          <Button icon={<ReloadOutlined />} onClick={refetch}>
            Yenile
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="large"
            onClick={() => setModalVisible(true)}
          >
            Yeni Hesap
          </Button>
        </div>
      </div>

      {!accounts || accounts.length === 0 ? (
        <Card className="text-center py-12">
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="Henüz hesabınız bulunmuyor"
          >
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalVisible(true)}>
              İlk Hesabınızı Oluşturun
            </Button>
          </Empty>
        </Card>
      ) : (
        <Row gutter={[16, 16]}>
          {accounts.map((account) => (
            <Col xs={24} sm={12} lg={8} key={account.id}>
              <Card
                className={`border-0 shadow-sm hover:shadow-lg transition-all cursor-pointer ${
                  !account.isActive ? 'opacity-60' : ''
                }`}
                actions={[
                  <Button
                    type="text"
                    icon={<EyeOutlined />}
                    onClick={() => navigate(`/accounts/${account.id}`)}
                  >
                    Detay
                  </Button>,
                  <Popconfirm
                    title={account.isActive ? 'Hesabı pasife almak istiyor musunuz?' : 'Hesabı aktif etmek istiyor musunuz?'}
                    onConfirm={() => handleToggleStatus(account.id)}
                    okText="Evet"
                    cancelText="Hayır"
                  >
                    <Button
                      type="text"
                      danger={account.isActive}
                      icon={account.isActive ? <StopOutlined /> : <CheckCircleOutlined />}
                    >
                      {account.isActive ? 'Pasife Al' : 'Aktif Et'}
                    </Button>
                  </Popconfirm>,
                ]}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                    <BankOutlined className="text-white text-xl" />
                  </div>
                  <Tag color={account.isActive ? 'success' : 'error'}>
                    {account.isActive ? 'Aktif' : 'Pasif'}
                  </Tag>
                </div>
                <Title level={4} className="!mb-1">
                  {account.accountName}
                </Title>
                <Text type="secondary" className="text-xs block mb-4">
                  {account.accountNumber}
                </Text>
                <div className="flex items-center justify-between">
                  <div>
                    <Text type="secondary" className="text-xs">
                      Bakiye
                    </Text>
                    <Title level={3} className="!mb-0 !mt-0">
                      {formatCurrency(account.balance)}
                    </Title>
                  </div>
                  <Tag color={getAccountTypeColor(account.accountType)}>
                    {account.accountType}
                  </Tag>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* Yeni Hesap Modal */}
      <Modal
        title="Yeni Hesap Oluştur"
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
        footer={null}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateAccount}
          initialValues={{ currency: 'TRY', accountType: 0 }}
        >
          <Form.Item
            name="accountName"
            label="Hesap Adı"
            rules={[{ required: true, message: 'Hesap adı zorunludur' }]}
          >
            <Input placeholder="Örn: Maaş Hesabı" />
          </Form.Item>

          <Form.Item
            name="accountType"
            label="Hesap Türü"
            rules={[{ required: true, message: 'Hesap türü seçiniz' }]}
          >
            <Select options={accountTypes} placeholder="Hesap türü seçin" />
          </Form.Item>

          <Form.Item
            name="currency"
            label="Para Birimi"
            rules={[{ required: true, message: 'Para birimi seçiniz' }]}
          >
            <Select
              options={[
                { value: 'TRY', label: 'Türk Lirası (₺)' },
                { value: 'USD', label: 'Amerikan Doları ($)' },
                { value: 'EUR', label: 'Euro (€)' },
              ]}
            />
          </Form.Item>

          <Form.Item className="mb-0">
            <Button type="primary" htmlType="submit" loading={creating} block>
              Hesap Oluştur
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};
