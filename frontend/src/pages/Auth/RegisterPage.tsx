import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, Divider, Row, Col } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, IdcardOutlined, PhoneOutlined, BankOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { RegisterRequest } from '../../models';

const { Title, Text } = Typography;

export const RegisterPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const onFinish = async (values: RegisterRequest) => {
    setLoading(true);
    try {
      await register(values);
      navigate('/dashboard');
    } catch {
      // Hata AuthContext'te gösteriliyor
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full shadow-lg mb-4">
            <BankOutlined className="text-4xl text-blue-600" />
          </div>
          <Title level={2} className="!text-white !mb-1">
            Varlık Yönetim
          </Title>
          <Text className="text-blue-200">
            Hesap oluşturun ve finansal özgürlüğünüzü yönetin
          </Text>
        </div>

        {/* Register Card */}
        <Card className="shadow-2xl rounded-2xl border-0">
          <Title level={3} className="text-center !mb-6">
            Kayıt Ol
          </Title>

          <Form
            name="register"
            onFinish={onFinish}
            layout="vertical"
            size="large"
            requiredMark={false}
          >
            <Row gutter={16}>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="firstName"
                  label="Ad"
                  rules={[{ required: true, message: 'Adınızı giriniz' }]}
                >
                  <Input
                    prefix={<UserOutlined className="text-gray-400" />}
                    placeholder="Adınız"
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="lastName"
                  label="Soyad"
                  rules={[{ required: true, message: 'Soyadınızı giriniz' }]}
                >
                  <Input
                    prefix={<UserOutlined className="text-gray-400" />}
                    placeholder="Soyadınız"
                  />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              name="tckn"
              label="T.C. Kimlik Numarası"
              rules={[
                { required: true, message: 'TCKN giriniz' },
                { len: 11, message: 'TCKN 11 haneli olmalıdır' },
                { pattern: /^\d+$/, message: 'TCKN sadece rakamlardan oluşmalıdır' }
              ]}
            >
              <Input
                prefix={<IdcardOutlined className="text-gray-400" />}
                placeholder="11 haneli TCKN"
                maxLength={11}
              />
            </Form.Item>

            <Form.Item
              name="email"
              label="E-posta"
              rules={[
                { required: true, message: 'E-posta giriniz' },
                { type: 'email', message: 'Geçerli bir e-posta giriniz' }
              ]}
            >
              <Input
                prefix={<MailOutlined className="text-gray-400" />}
                placeholder="E-posta adresiniz"
              />
            </Form.Item>

            <Form.Item
              name="phoneNumber"
              label="Telefon (Opsiyonel)"
            >
              <Input
                prefix={<PhoneOutlined className="text-gray-400" />}
                placeholder="Telefon numaranız"
              />
            </Form.Item>

            <Row gutter={16}>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="password"
                  label="Şifre"
                  rules={[
                    { required: true, message: 'Şifre giriniz' },
                    { min: 6, message: 'Şifre en az 6 karakter olmalıdır' }
                  ]}
                >
                  <Input.Password
                    prefix={<LockOutlined className="text-gray-400" />}
                    placeholder="Şifreniz"
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="confirmPassword"
                  label="Şifre Tekrar"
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
                >
                  <Input.Password
                    prefix={<LockOutlined className="text-gray-400" />}
                    placeholder="Şifre tekrar"
                  />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item className="mb-4">
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                block
                className="h-12 text-base font-medium rounded-lg"
              >
                Kayıt Ol
              </Button>
            </Form.Item>
          </Form>

          <Divider plain>
            <Text type="secondary">veya</Text>
          </Divider>

          <div className="text-center">
            <Text type="secondary">Zaten hesabınız var mı? </Text>
            <Link to="/login" className="font-medium text-blue-600 hover:text-blue-700">
              Giriş Yapın
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};



