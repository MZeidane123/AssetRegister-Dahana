import { useNavigate } from 'react-router-dom'
import { Form, Input, Button, Typography, Alert } from 'antd'
import { UserOutlined, LockOutlined, SafetyOutlined } from '@ant-design/icons'
import { useLogin } from '@/api/useAuth'

const { Text } = Typography

export default function LoginPage() {
  const [form] = Form.useForm()
  const navigate = useNavigate()
  const loginMutation = useLogin()

  const onFinish = async (values: { email: string; password: string }) => {
    try {
      await loginMutation.mutateAsync(values)
      navigate('/dashboard')
    } catch {
      // Error is handled by the mutation
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0a1628 0%, #0d2b4a 40%, #0f3460 70%, #0a1628 100%)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Decorative blobs */}
      <div style={{
        position: 'absolute', top: '-10%', left: '-5%',
        width: 400, height: 400, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: '-10%', right: '-5%',
        width: 500, height: 500, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', top: '30%', right: '10%',
        width: 200, height: 200, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(16,185,129,0.08) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Grid dots pattern */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'radial-gradient(rgba(255,255,255,0.04) 1px, transparent 1px)',
        backgroundSize: '32px 32px',
        pointerEvents: 'none',
      }} />

      {/* Main card - Clean White Theme */}
      <div
        style={{
          width: 440,
          padding: '44px 40px',
          borderRadius: 24,
          background: '#ffffff',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.35)',
          zIndex: 1,
        }}
      >
        {/* Logo section */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 20,
            width: '100%',
          }}>
            <img
              src="/logoyangkepake.png"
              alt="Logo"
              style={{
                maxHeight: 110,
                maxWidth: '90%',
                width: 'auto',
                height: 'auto',
                objectFit: 'contain',
                display: 'block',
                margin: '0 auto',
              }}
            />
          </div>

          <div style={{
            width: 48, height: 3,
            background: 'linear-gradient(90deg, transparent, #3b82f6, transparent)',
            margin: '0 auto 16px',
            borderRadius: 2,
          }} />

          <Text style={{
            color: '#64748b',
            fontSize: 12,
            letterSpacing: 1.5,
            textTransform: 'uppercase',
            fontWeight: 600,
            display: 'block',
          }}>
            Sistem Informasi Manajemen Aset IT
          </Text>
        </div>

        {/* Error alert */}
        {loginMutation.isError && (
          <Alert
            type="error"
            message="Login Gagal"
            description="Email atau password salah. Silakan coba lagi."
            showIcon
            style={{
              marginBottom: 20,
              borderRadius: 12,
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#991b1b',
            }}
          />
        )}

        {/* Form */}
        <Form
          form={form}
          name="login"
          onFinish={onFinish}
          layout="vertical"
          size="large"
        >
          <Form.Item
            name="email"
            style={{ marginBottom: 16 }}
            rules={[
              { required: true, message: 'Email wajib diisi' },
              { type: 'email', message: 'Format email tidak valid' },
            ]}
          >
            <Input
              prefix={<UserOutlined style={{ color: '#94a3b8' }} />}
              placeholder="Alamat Email"
              autoComplete="email"
              style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: 12,
                color: '#0f172a',
                height: 50,
              }}
            />
          </Form.Item>

          <Form.Item
            name="password"
            style={{ marginBottom: 28 }}
            rules={[{ required: true, message: 'Password wajib diisi' }]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#94a3b8' }} />}
              placeholder="Password"
              autoComplete="current-password"
              style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: 12,
                color: '#0f172a',
                height: 50,
              }}
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0 }}>
            <Button
              type="primary"
              htmlType="submit"
              loading={loginMutation.isPending}
              block
              style={{
                height: 50,
                borderRadius: 12,
                fontSize: 16,
                fontWeight: 600,
                background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                border: 'none',
                boxShadow: '0 4px 20px rgba(37,99,235,0.35)',
                letterSpacing: 0.5,
              }}
            >
              Masuk
            </Button>
          </Form.Item>
        </Form>

        {/* Footer note */}
        <div style={{
          marginTop: 28,
          paddingTop: 20,
          borderTop: '1px solid #f1f5f9',
          textAlign: 'center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
        }}>
          <SafetyOutlined style={{ color: '#94a3b8', fontSize: 13 }} />
          <Text style={{ color: '#64748b', fontSize: 12, fontWeight: 500 }}>
            Akses terbatas untuk personel yang berwenang
          </Text>
        </div>
      </div>

      {/* Global style override for inputs inside white card */}
      <style>{`
        #login .ant-input,
        #login .ant-input-password input {
          background: transparent !important;
          color: #0f172a !important;
        }
        #login .ant-input::placeholder,
        #login .ant-input-password input::placeholder {
          color: #94a3b8 !important;
        }
        #login .ant-input-affix-wrapper {
          background: #f8fafc !important;
          border-color: #e2e8f0 !important;
        }
        #login .ant-input-affix-wrapper:hover,
        #login .ant-input-affix-wrapper-focused {
          border-color: #2563eb !important;
          background: #ffffff !important;
          box-shadow: 0 0 0 3px rgba(37,99,235,0.12) !important;
        }
        #login .ant-input-password-icon {
          color: #94a3b8 !important;
        }
        #login .ant-form-item-explain-error {
          color: #ef4444 !important;
        }
      `}</style>
    </div>
  )
}
