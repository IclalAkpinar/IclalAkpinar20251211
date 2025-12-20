import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, Divider } from 'antd';
import { UserOutlined, LockOutlined, BankOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LoginRequest } from '../../models';

const { Title, Text } = Typography;

export const LoginPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const onFinish = async (values: LoginRequest) => {
    setLoading(true);
    try {
      await login(values);
      navigate('/dashboard');
    } catch {
      // Hata AuthContext'te gösteriliyor
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full shadow-lg mb-4">
            <BankOutlined className="text-4xl text-blue-600" />
          </div>
          <Title level={2} className="!text-white !mb-1">
            Varlık Yönetim
          </Title>
          <Text className="text-blue-200">
            Güvenli finansal yönetim platformu
          </Text>
        </div>

        {/* Login Card */}
        <Card className="shadow-2xl rounded-2xl border-0">
          <Title level={3} className="text-center !mb-6">
            Giriş Yap
          </Title>

          <Form
            name="login"
            onFinish={onFinish}
            layout="vertical"
            size="large"
            requiredMark={false}
          >
            <Form.Item
              name="identifier"
              label="TCKN veya E-posta"
              rules={[{ required: true, message: 'TCKN veya E-posta giriniz' }]}
            >
              <Input
                prefix={<UserOutlined className="text-gray-400" />}
                placeholder="TCKN veya E-posta adresiniz"
              />
            </Form.Item>

            <Form.Item
              name="password"
              label="Şifre"
              rules={[{ required: true, message: 'Şifrenizi giriniz' }]}
            >
              <Input.Password
                prefix={<LockOutlined className="text-gray-400" />}
                placeholder="Şifreniz"
              />
            </Form.Item>

            <Form.Item className="mb-4">
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                block
                className="h-12 text-base font-medium rounded-lg"
              >
                Giriş Yap
              </Button>
            </Form.Item>
          </Form>

          <Divider plain>
            <Text type="secondary">veya</Text>
          </Divider>

          <div className="text-center">
            <Text type="secondary">Hesabınız yok mu? </Text>
            <Link to="/register" className="font-medium text-blue-600 hover:text-blue-700">
              Kayıt Olun
            </Link>
          </div>
        </Card>

        {/* Demo bilgileri */}
        <Card className="mt-4 bg-white/10 border-0 backdrop-blur-sm">
          <Text className="text-white text-sm">
            <strong>Demo Hesapları:</strong>
            <br />
            Admin: admin@varlikyonetim.com / Admin123!
            <br />
            Kullanıcı: ahmet.yilmaz@email.com / User123!
          </Text>
        </Card>
      </div>
    </div>
  );
};



