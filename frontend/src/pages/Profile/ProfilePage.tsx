import React, { useState } from 'react';
import {
  Card,
  Form,
  Input,
  Button,
  Typography,
  Descriptions,
  Avatar,
  Row,
  Col,
  message,
  Divider,
  Tag,
} from 'antd';
import { UserOutlined, MailOutlined, PhoneOutlined, IdcardOutlined, EditOutlined } from '@ant-design/icons';
import { useAuth, usePut } from '../../hooks';
import { authService } from '../../services';
import { User, UpdateProfileRequest } from '../../models';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

export const ProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form] = Form.useForm();

  // ✅ Service kullanımı
  const { execute: updateProfile, loading } = usePut((data: UpdateProfileRequest) => 
    authService.updateProfile(data)
  );

  const handleUpdate = async (values: UpdateProfileRequest) => {
    const updatedUser = await updateProfile(values);
    if (updatedUser) {
      updateUser(updatedUser);
      message.success('Profil başarıyla güncellendi');
      setEditing(false);
    } else {
      message.error('Profil güncellenemedi');
    }
  };

  const startEditing = () => {
    form.setFieldsValue({
      firstName: user?.firstName,
      lastName: user?.lastName,
      phoneNumber: user?.phoneNumber,
    });
    setEditing(true);
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <Title level={3} className="!mb-1">
          Profilim
        </Title>
        <Text type="secondary">Kişisel bilgilerinizi görüntüleyin ve düzenleyin</Text>
      </div>

      <Row gutter={[24, 24]}>
        {/* Profil Kartı */}
        <Col xs={24} md={8}>
          <Card className="text-center shadow-sm border-0">
            <Avatar size={100} icon={<UserOutlined />} className="bg-blue-500 mb-4" />
            <Title level={4} className="!mb-1">
              {user?.fullName}
            </Title>
            <Tag color={user?.role === 'Admin' ? 'gold' : 'blue'}>
              {user?.role === 'Admin' ? 'Yönetici' : 'Kullanıcı'}
            </Tag>
            <Divider />
            <div className="text-left space-y-2">
              <div className="flex items-center gap-2 text-gray-600">
                <MailOutlined />
                <Text ellipsis className="flex-1">
                  {user?.email}
                </Text>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <IdcardOutlined />
                <Text>{user?.tckn}</Text>
              </div>
              {user?.phoneNumber && (
                <div className="flex items-center gap-2 text-gray-600">
                  <PhoneOutlined />
                  <Text>{user?.phoneNumber}</Text>
                </div>
              )}
            </div>
          </Card>
        </Col>

        {/* Bilgiler / Düzenleme */}
        <Col xs={24} md={16}>
          <Card
            title="Kişisel Bilgiler"
            className="shadow-sm border-0"
            extra={
              !editing && (
                <Button type="primary" icon={<EditOutlined />} onClick={startEditing}>
                  Düzenle
                </Button>
              )
            }
          >
            {editing ? (
              <Form form={form} layout="vertical" onFinish={handleUpdate}>
                <Row gutter={16}>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      name="firstName"
                      label="Ad"
                      rules={[{ required: true, message: 'Ad zorunludur' }]}
                    >
                      <Input prefix={<UserOutlined />} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      name="lastName"
                      label="Soyad"
                      rules={[{ required: true, message: 'Soyad zorunludur' }]}
                    >
                      <Input prefix={<UserOutlined />} />
                    </Form.Item>
                  </Col>
                </Row>
                <Form.Item name="phoneNumber" label="Telefon">
                  <Input prefix={<PhoneOutlined />} placeholder="5XX XXX XX XX" />
                </Form.Item>
                <div className="flex gap-2">
                  <Button onClick={() => setEditing(false)}>İptal</Button>
                  <Button type="primary" htmlType="submit" loading={loading}>
                    Kaydet
                  </Button>
                </div>
              </Form>
            ) : (
              <Descriptions column={1} labelStyle={{ width: 150 }}>
                <Descriptions.Item label="Ad">{user?.firstName}</Descriptions.Item>
                <Descriptions.Item label="Soyad">{user?.lastName}</Descriptions.Item>
                <Descriptions.Item label="E-posta">{user?.email}</Descriptions.Item>
                <Descriptions.Item label="TCKN">{user?.tckn}</Descriptions.Item>
                <Descriptions.Item label="Telefon">{user?.phoneNumber || '-'}</Descriptions.Item>
                <Descriptions.Item label="Kayıt Tarihi">
                  {dayjs(user?.createdAt).format('DD MMMM YYYY')}
                </Descriptions.Item>
                <Descriptions.Item label="Hesap Durumu">
                  <Tag color={user?.isActive ? 'success' : 'error'}>
                    {user?.isActive ? 'Aktif' : 'Pasif'}
                  </Tag>
                </Descriptions.Item>
              </Descriptions>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};
