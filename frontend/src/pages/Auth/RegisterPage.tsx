import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, Divider, Row, Col, Alert } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, IdcardOutlined, PhoneOutlined, BankOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { RegisterRequest } from '../../models';

const { Title, Text } = Typography;

export const RegisterPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form] = Form.useForm();
  const { register } = useAuth();
  const navigate = useNavigate();

  const onFinish = async (values: RegisterRequest) => {
    setLoading(true);
    setError(null);
    try {
      await register(values);
      navigate('/dashboard');
    } catch (err: any) {
      // Hata mesajını düzgün şekilde yakala
      let errorMessage = 'Kayıt işlemi başarısız oldu. Lütfen tekrar deneyin.';
      
      if (err?.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err?.message) {
        errorMessage = err.message;
      } else if (typeof err === 'string') {
        errorMessage = err;
      }
      
      setError(errorMessage);
      console.error('Register error:', err); // Network tab'da görmek için
      
      // Şifre ile ilgili hatalar için özel mesaj
      if (errorMessage.toLowerCase().includes('password') || errorMessage.toLowerCase().includes('şifre')) {
        form.setFields([
          { name: 'password', errors: [errorMessage] },
          { name: 'confirmPassword', errors: [] }
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-2xl">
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
            Hesap oluşturun ve finansal özgürlüğünüzü yönetin
          </Text>
        </div>

        {/* Register Card */}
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
              Yeni Hesap Oluştur
            </Title>
            <Text className="block text-center text-gray-500 text-sm">
              Bilgilerinizi doldurarak hesabınızı oluşturun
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
            name="register"
            onFinish={onFinish}
            layout="vertical"
            size="large"
            requiredMark={false}
            onValuesChange={() => setError(null)}
          >
            <Row gutter={16}>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="firstName"
                  label={<span className="text-gray-700 font-semibold text-sm">Ad</span>}
                  rules={[{ required: true, message: 'Adınızı giriniz' }]}
                  className="mb-5"
                >
                  <Input
                    prefix={<UserOutlined className="text-gray-400" />}
                    placeholder="Adınız"
                    className="rounded-lg h-11"
                    style={{ fontSize: '15px' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="lastName"
                  label={<span className="text-gray-700 font-semibold text-sm">Soyad</span>}
                  rules={[{ required: true, message: 'Soyadınızı giriniz' }]}
                  className="mb-5"
                >
                  <Input
                    prefix={<UserOutlined className="text-gray-400" />}
                    placeholder="Soyadınız"
                    className="rounded-lg h-11"
                    style={{ fontSize: '15px' }}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              name="tckn"
              label={<span className="text-gray-700 font-semibold text-sm">T.C. Kimlik Numarası</span>}
              rules={[
                { required: true, message: 'TCKN giriniz' },
                { len: 11, message: 'TCKN 11 haneli olmalıdır' },
                { pattern: /^\d+$/, message: 'TCKN sadece rakamlardan oluşmalıdır' }
              ]}
              className="mb-5"
            >
              <Input
                prefix={<IdcardOutlined className="text-gray-400" />}
                placeholder="11 haneli TCKN"
                maxLength={11}
                className="rounded-lg h-11"
                style={{ fontSize: '15px' }}
              />
            </Form.Item>

            <Form.Item
              name="email"
              label={<span className="text-gray-700 font-semibold text-sm">E-posta</span>}
              rules={[
                { required: true, message: 'E-posta giriniz' },
                { type: 'email', message: 'Geçerli bir e-posta giriniz' }
              ]}
              className="mb-5"
            >
              <Input
                prefix={<MailOutlined className="text-gray-400" />}
                placeholder="E-posta adresiniz"
                className="rounded-lg h-11"
                style={{ fontSize: '15px' }}
              />
            </Form.Item>

            <Form.Item
              name="phoneNumber"
              label={<span className="text-gray-700 font-semibold text-sm">Telefon <span className="text-gray-400 font-normal">(Opsiyonel)</span></span>}
              className="mb-5"
            >
              <Input
                prefix={<PhoneOutlined className="text-gray-400" />}
                placeholder="Telefon numaranız"
                className="rounded-lg h-11"
                style={{ fontSize: '15px' }}
              />
            </Form.Item>

            <Row gutter={16}>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="password"
                  label={<span className="text-gray-700 font-semibold text-sm">Şifre</span>}
                  rules={[
                    { required: true, message: 'Şifre giriniz' },
                    { min: 6, message: 'Şifre en az 6 karakter olmalıdır' }
                  ]}
                  className="mb-5"
                >
                  <Input.Password
                    prefix={<LockOutlined className="text-gray-400" />}
                    placeholder="Şifreniz"
                    className="rounded-lg h-11"
                    style={{ fontSize: '15px' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="confirmPassword"
                  label={<span className="text-gray-700 font-semibold text-sm">Şifre Tekrar</span>}
                  dependencies={['password']}
                  rules={[
                    { required: true, message: 'Şifre tekrarı giriniz' },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue('password') === value) {
                          return Promise.resolve();
                        }
                        return Promise.reject(new Error('Şifreler eşleşmiyor'));
                      },
                    }),
                  ]}
                  className="mb-6"
                >
                  <Input.Password
                    prefix={<LockOutlined className="text-gray-400" />}
                    placeholder="Şifre tekrar"
                    className="rounded-lg h-11"
                    style={{ fontSize: '15px' }}
                  />
                </Form.Item>
              </Col>
            </Row>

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
                {loading ? 'Kayıt yapılıyor...' : 'Kayıt Ol'}
              </Button>
            </Form.Item>
          </Form>

          <Divider plain className="my-8">
            <Text type="secondary" className="text-gray-400 text-xs font-medium">veya</Text>
          </Divider>

          <div className="text-center">
            <Text type="secondary" className="text-gray-600 text-sm">
              Zaten hesabınız var mı?{' '}
              <Link 
                to="/login" 
                className="font-semibold text-blue-600 hover:text-blue-700 transition-colors"
              >
                Giriş Yapın
              </Link>
            </Text>
          </div>
        </Card>
      </div>
    </div>
  );
};
