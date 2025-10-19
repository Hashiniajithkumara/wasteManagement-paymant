import React, { useState, useEffect, useRef } from 'react';
import {
  Layout,
  Card,
  Typography,
  Space,
  Row,
  Col,
  Form,
  Input,
  Button,
  Divider,
  message,
  Tag,
  Modal,
  Avatar,
} from 'antd';
import {
  LeftOutlined,
  BellOutlined,
  SettingOutlined,
  HomeOutlined,
  HistoryOutlined,
  CreditCardOutlined,
  UserOutlined,
  BankOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useBalance } from '../context/BalanceContext';
import axios from 'axios';

const { Header, Content, Footer } = Layout;
const { Title, Text } = Typography;

export default function PaymentPage() {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { balance, setBalance } = useBalance();
  const [submitting, setSubmitting] = useState(false);
  const [methods, setMethods] = useState([]);
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [showTimeout, setShowTimeout] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    axios
      .get('http://localhost:5000/api/payments')
      .then((res) => setMethods(res.data))
      .catch(() => message.error('Failed to fetch payment methods'));
  }, []);

  const startTimeout = () => {
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setShowTimeout(true), 40000);
  };
  const clearTimeoutFn = () => clearTimeout(timeoutRef.current);

  useEffect(() => {
    startTimeout();
    return () => clearTimeoutFn();
  }, []);

  useEffect(() => {
    if (selectedMethod) {
      form.setFieldsValue({
        cardNumber: selectedMethod.cardNumber || '',
        expiry: selectedMethod.expiry || '',
        cvc: selectedMethod.cvc || '',
      });
    }
  }, [selectedMethod, form]);

  const formatCard = (v = '') =>
    v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
  const formatExpiry = (v = '') =>
    v
      .replace(/\D/g, '')
      .slice(0, 4)
      .replace(/(\d{2})(\d{1,2})?/, (_, m, y = '') => (y ? `${m}/${y}` : m));

  const isExpiryValid = (mmYY) => {
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(mmYY)) return false;
    const [mmStr, yyStr] = mmYY.split('/');
    const mm = Number(mmStr);
    const yy = Number(yyStr);
    const expYear = 2000 + yy;
    const now = new Date();
    const exp = new Date(expYear, mm, 0, 23, 59, 59);
    return exp >= now;
  };

  const onFinish = async (values) => {
    const amount = parseFloat(values.amount);
    if (isNaN(amount) || amount <= 0) {
      message.warning('Please enter a valid payment amount 💳');
      return;
    }
    if (!isExpiryValid(values.expiry)) {
      message.error('Card has expired or the date is invalid.');
      return;
    }

    setSubmitting(true);
    try {
      const status = amount <= balance ? 'success' : 'failed';
      const res = await axios.post('http://localhost:5000/api/bills', {
        amount: values.amount,
        paymentMethod: selectedMethod ? selectedMethod._id || selectedMethod.id : null,
        senderName: values.cardName,
        status,
      });

      if (status === 'success') {
        const newBalance = balance - amount;
        setBalance(newBalance);
        clearTimeoutFn();
        form.resetFields();
        navigate(`/success/${res.data._id}`);
      } else {
        navigate(`/unsuccess/${res.data._id}`);
      }
    } catch (err) {
      clearTimeoutFn();
      message.error('Failed to store payment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout style={{ minHeight: '100vh', background: '#f6f7fb' }}>
      {/* Header */}
      <Header
        style={{
          background: '#fff',
          borderBottom: '1px solid #f0f0f0',
          padding: '0 16px',
          lineHeight: '56px',
          height: 56,
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}
      >
        <Row align="middle" justify="space-between">
          <Col>
            <Space size={16} align="center">
              <Button type="text" icon={<LeftOutlined />} onClick={() => navigate(-1)} />
              <Title level={4} style={{ margin: 0 }}></Title>
            </Space>
          </Col>
          <Col>
            <Space size={16}>
              <BellOutlined />
              <SettingOutlined />
            </Space>
          </Col>
        </Row>
      </Header>

      <Content style={{ padding: '16px', paddingBottom: 88 }}>
        <Space direction="vertical" size={0.1} style={{ width: '100%' }}>
          {/* Balance card */}
          <Card
            bodyStyle={{
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              height: 150,
            }}
            style={{
              background:
                'linear-gradient(135deg, rgba(42,194,133,1) 0%, rgba(45,158,224,1) 100%)',
              color: '#fff',
              border: 'none',
              borderRadius: 16,
              marginBottom: 16,
            }}
          >
            <Title level={3} style={{ color: '#fff', margin: 0, fontWeight: 700 }}>
              LKR {balance.toFixed(2)}
            </Title>
            <Text style={{ color: 'rgba(255,255,255,0.95)' }}>Current Balance</Text>
          </Card>

          {/* Payment Methods */}
          <div>
            <Text
              strong
              style={{
                fontSize: 16,
                color: '#000',
              }}
            >
              Choose a payment method
            </Text>
            <br />
            <br />

            <Space direction="vertical" style={{ width: '100%' }} size={8}>
              {methods.map((m) => (
                <Card
                  key={m._id || m.id}
                  size="large"
                 
                  style={{
                    borderRadius: 16,
                    border:
                      selectedMethod &&
                      (selectedMethod._id || selectedMethod.id) === (m._id || m.id)
                        ? '2px solid #20c46b'
                        : '1px solid #f0f0f0',
                    marginBottom:
                      selectedMethod &&
                      (selectedMethod._id || selectedMethod.id) === (m._id || m.id)
                        ? 16
                        : 4,
                    cursor: 'pointer',
                    background:
                      selectedMethod &&
                      (selectedMethod._id || selectedMethod.id) === (m._id || m.id)
                        ? '#eef1ff'
                        : '#ffffff',
                        
                  }}
                  bodyStyle={{ padding: 10, display: 'flex', alignItems: 'center', gap: 10 }}
                  onClick={() => setSelectedMethod(m)}
                >
                  {/* Avatar */}
                  <Avatar
                    size={40}
                    icon={m.kind === 'bank' ? <BankOutlined /> : <CreditCardOutlined />}
                    style={{
                      background: m.kind === 'bank' ? '#f2fbff' : '#eef1ff',
                      color: 'rgba(45,158,224,1)',
                    }}
                  />

                  {/* Card info */}
                  <div style={{ flex: 1 }}>
                    <Text style={{ color: '#000', fontSize: 14 }}>{m.title}</Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: 13, color: '#929191ff' }}>
                      {m.subtitle}
                    </Text>
                  </div>

                  {m.isDefault && (
                    <Tag color="success" style={{ marginLeft: 'auto' }}>
                      Default
                    </Tag>
                  )}
                </Card>
              ))}
            </Space>
          </div>
          <br />

          <Divider style={{ margin: '8px 0 0', borderColor: '#cbcbcbff' }} />
          <br />

          <Text
            strong
            style={{
              display: 'block',
              textAlign: 'center',
              fontSize: 16,
              color: '#000',
            }}
          >
            Pay with card
          </Text>

          {/* Form */}
          <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false}>
            <Form.Item
              label="Amount"
              name="amount"
              style={{ marginBottom: 12, color: '#c2c1c1ff' }}
              rules={[{ required: true, message: 'Please enter amount' }]}
            >
              <Input
                prefix={<span style={{ color: '#c2c1c1ff' }}>LKR</span>}
                type="number"
                min={0}
                inputMode="decimal"
              />
            </Form.Item>

            <Form.Item
              label="Name"
              name="cardName"
              style={{ marginBottom: 12, color: '#000' }}
              rules={[{ required: true, message: 'Please enter the name' }]}
            >
              <Input size="large" placeholder="Name as on card" maxLength={40} />
            </Form.Item>

            <Text type="secondary" style={{ color: '#000' }}>
              Card Information
            </Text>

            <Form.Item
              name="cardNumber"
              style={{ marginTop: 8, marginBottom: 12 }}
              rules={[
                { required: true, message: 'Card number is required' },
                {
                  validator: (_, v) => {
                    const digits = (v || '').replace(/\s/g, '');
                    return digits.length === 16
                      ? Promise.resolve()
                      : Promise.reject(new Error('Enter a 16-digit card number'));
                  },
                },
              ]}
            >
              <Input
                inputMode="numeric"
                size="large"
                placeholder="1234 5678 1234 5678"
                maxLength={19}
                onChange={(e) => form.setFieldValue('cardNumber', formatCard(e.target.value))}
              />
            </Form.Item>

            <Row gutter={12}>
              <Col span={12}>
                <Form.Item
                  name="expiry"
                  style={{ marginBottom: 12 }}
                  rules={[
                    { required: true, message: 'Expiry is required' },
                    { pattern: /^(0[1-9]|1[0-2])\/\d{2}$/, message: 'Use MM/YY' },
                  ]}
                >
                  <Input
                    inputMode="numeric"
                    size="large"
                    placeholder="MM/YY"
                    maxLength={5}
                    onChange={(e) => form.setFieldValue('expiry', formatExpiry(e.target.value))}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="cvc"
                  style={{ marginBottom: 12 }}
                  rules={[
                    { required: true, message: 'CVC is required' },
                    { pattern: /^\d{3,4}$/, message: '3–4 digits' },
                  ]}
                >
                  <Input.Password inputMode="numeric" size="large" placeholder="CVC" maxLength={4} />
                </Form.Item>
              </Col>
            </Row>

            <Button
              type="primary"
              htmlType="submit"
              size="large"
              block
              disabled={submitting}
              loading={submitting}
              style={{
                height: 48,
                borderRadius: 8,
                background: '#18b874',
                borderColor: '#18b874',
              }}
            >
              Pay Now
            </Button>
          </Form>
        </Space>
      </Content>

      {/* Footer */}
      <Footer
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          background: '#fff',
          borderTop: '1px solid #f0f0f0',
          padding: '6px 8px 10px',
        }}
      >
        <Row justify="space-around" align="middle">
          <NavItem icon={<HomeOutlined />} label="Home" active={false} />
          <NavItem icon={<HistoryOutlined />} label="History" active={false} />
          <NavItem icon={<CreditCardOutlined />} label="Payment" active />
          <NavItem icon={<UserOutlined />} label="Profile" active={false} />
        </Row>
      </Footer>

      {/* Timeout Modal */}
      <Modal
        centered
        open={showTimeout}
        closable={false}
        maskClosable={false}
        title="Session Timed Out"
        footer={[
          <Button
            background="rgba(45,158,224,1)"
            key="restart"
            type="primary"
            onClick={() => {
              setShowTimeout(false);
              clearTimeoutFn();
              startTimeout();
              message.success('Session restarted');
              navigate('/pay');
            }}
          >
            Restart Again
          </Button>,
        ]}
      >
        <Text>
          Your payment session timed out after 40 seconds. You can restart the session to continue.
        </Text>
      </Modal>
    </Layout>
  );
}

function NavItem({ icon, label, active }) {
  return (
    <Col>
      <Space direction="vertical" align="center" size={2}>
        <span
          style={{
            fontSize: 20,
            color: active ? 'rgba(45,158,224,1)' : '#8c8c8c',
            lineHeight: 1,
          }}
        >
          {icon}
        </span>
        <Typography.Text
          style={{
            fontSize: 12,
            color: active ? 'rgba(45,158,224,1)' : '#8c8c8c',
            fontWeight: active ? 600 : 400,
          }}
        >
          {label}
        </Typography.Text>
      </Space>
    </Col>
  );
}
