import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, Divider, Alert, Space } from 'antd';
import { UserOutlined, LockOutlined, BankOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LoginRequest } from '../../models';

const { Title, Text } = Typography;

export const LoginPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form] = Form.useForm();
  const { login } = useAuth();
  const navigate = useNavigate();

  const onFinish = async (values: LoginRequest) => {
    setLoading(true);
    setError(null);
    try {
      await login(values);
      navigate('/dashboard');
    } catch (err: any) {
      // Hata mesajını düzgün şekilde yakala
      let errorMessage = 'Giriş başarısız oldu. Lütfen bilgilerinizi kontrol edin.';
      
      if (err?.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err?.message) {
        errorMessage = err.message;
      } else if (typeof err === 'string') {
        errorMessage = err;
      }
      
      setError(errorMessage);
      console.error('Login error:', err); // Network tab'da görmek için
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md">
        {/* Logo Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-md mb-4 border border-gray-100">
            <BankOutlined className="text-3xl text-gray-800" />
          </div>
          <Title 
            level={1} 
            className="!text-gray-900 !mb-2 !font-bold" 
            style={{ fontSize: '1.875rem', letterSpacing: '-0.025em' }}
          >
            Varlık Yönetim
          </Title>
          <Text className="text-gray-600 text-sm">
            Güvenli finansal yönetim platformu
          </Text>
        </div>

        {/* Login Card */}
        <Card 
          className="shadow-xl rounded-2xl border-0 overflow-hidden"
          bodyStyle={{ padding: '48px 40px' }}
        >
          <div className="mb-8">
            <Title 
              level={2} 
              className="text-center !mb-3 !text-gray-900 !font-semibold" 
              style={{ fontSize: '1.5rem', letterSpacing: '-0.025em' }}
            >
              Giriş Yap
            </Title>
            <Text className="block text-center text-gray-500 text-sm">
              Hesabınıza giriş yapmak için bilgilerinizi girin
            </Text>
          </div>

          {error && (
            <Alert
              message={error}
              type="error"
              showIcon
              closable
              onClose={() => setError(null)}
              className="mb-6 rounded-lg"
              style={{ marginBottom: '24px' }}
            />
          )}

          <Form
            form={form}
            name="login"
            onFinish={onFinish}
            layout="vertical"
            size="large"
            requiredMark={false}
            onValuesChange={() => setError(null)}
          >
            <Form.Item
              name="identifier"
              label={<span className="text-gray-700 font-semibold text-sm">TCKN veya E-posta</span>}
              rules={[{ required: true, message: 'TCKN veya E-posta giriniz' }]}
              className="mb-5"
            >
              <Input
                prefix={<UserOutlined className="text-gray-400" />}
                placeholder="TCKN veya E-posta adresiniz"
                className="rounded-lg h-11"
                style={{ fontSize: '15px' }}
              />
            </Form.Item>

            <Form.Item
              name="password"
              label={<span className="text-gray-700 font-semibold text-sm">Şifre</span>}
              rules={[{ required: true, message: 'Şifrenizi giriniz' }]}
              className="mb-6"
            >
              <Input.Password
                prefix={<LockOutlined className="text-gray-400" />}
                placeholder="Şifreniz"
                className="rounded-lg h-11"
                style={{ fontSize: '15px' }}
              />
            </Form.Item>

            <Form.Item className="mb-0">
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                block
                className="h-12 text-base font-semibold rounded-lg shadow-sm hover:shadow-md transition-all"
                style={{ 
                  backgroundColor: '#2563eb',
                  borderColor: '#2563eb',
                  fontSize: '15px'
                }}
              >
                {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
              </Button>
            </Form.Item>
          </Form>

          <Divider plain className="my-8">
            <Text type="secondary" className="text-gray-400 text-xs font-medium">veya</Text>
          </Divider>

          <div className="text-center">
            <Text type="secondary" className="text-gray-600 text-sm">
              Hesabınız yok mu?{' '}
              <Link 
                to="/register" 
                className="font-semibold text-blue-600 hover:text-blue-700 transition-colors"
              >
                Kayıt Olun
              </Link>
            </Text>
          </div>
        </Card>

        {/* Demo Accounts */}
        <Card 
          className="mt-6 border border-gray-200 rounded-xl shadow-sm bg-white"
          bodyStyle={{ padding: '20px' }}
        >
          <Space direction="vertical" size="small" className="w-full">
            <Text className="text-gray-900 font-semibold text-sm block">
              Demo Hesapları:
            </Text>
            <div className="space-y-2 text-sm">
              <div className="text-gray-700">
                <span className="font-medium text-gray-900">Admin:</span>{' '}
                <span className="text-gray-600">admin@varlikyonetim.com</span>
                <span className="text-gray-400 mx-1">/</span>
                <span className="text-gray-600">Admin123!</span>
              </div>
              <div className="text-gray-700">
                <span className="font-medium text-gray-900">Kullanıcı:</span>{' '}
                <span className="text-gray-600">ahmet.yilmaz@email.com</span>
                <span className="text-gray-400 mx-1">/</span>
                <span className="text-gray-600">User123!</span>
              </div>
            </div>
          </Space>
        </Card>
      </div>
    </div>
  );
};
