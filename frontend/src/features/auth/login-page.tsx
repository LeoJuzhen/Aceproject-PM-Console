import { useState } from 'react';
import { login } from './auth-api';
import { useAuthStore } from './use-auth-store';

type LoginFormValues = {
  identifier: string;
  password: string;
};

const containerStyle: React.CSSProperties = {
  minHeight: '100vh',
  display: 'grid',
  placeItems: 'center',
  background: 'linear-gradient(180deg, #f5f7fb 0%, #eef2ff 100%)',
  padding: 24,
};

const cardStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: 420,
  background: '#fff',
  borderRadius: 16,
  boxShadow: '0 20px 60px rgba(15, 23, 42, 0.12)',
  padding: 24,
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  border: '1px solid #d0d7e2',
  borderRadius: 10,
  fontSize: 14,
  outline: 'none',
  boxSizing: 'border-box',
};

const buttonStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px 16px',
  border: 'none',
  borderRadius: 10,
  background: '#2563eb',
  color: '#fff',
  fontSize: 14,
  fontWeight: 600,
  cursor: 'pointer',
};

export function LoginPage() {
  const setSession = useAuthStore((state) => state.setSession);
  const currentUser = useAuthStore((state) => state.currentUser);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [values, setValues] = useState<LoginFormValues>({
    identifier: 'leo',
    password: 'Password123!',
  });

  const handleChange = (field: keyof LoginFormValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const result = await login(values);
      setSession(result.accessToken, result.user);
    } catch {
      setErrorMessage('登录失败，请检查用户名/邮箱或密码。');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ margin: '0 0 8px', fontSize: 28 }}>登录项目管理后台</h1>
          <p style={{ margin: 0, color: '#64748b', lineHeight: 1.6 }}>
            支持使用用户名或邮箱登录，进入项目、WBS、甘特图与资源视图。
          </p>
        </div>

        {currentUser ? (
          <div style={{ marginBottom: 16, padding: 12, borderRadius: 10, background: '#ecfdf5', color: '#166534' }}>
            当前已登录：{currentUser.name}（{currentUser.email}）
          </div>
        ) : null}

        {errorMessage ? (
          <div style={{ marginBottom: 16, padding: 12, borderRadius: 10, background: '#fef2f2', color: '#b91c1c' }}>
            {errorMessage}
          </div>
        ) : null}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>用户名或邮箱</label>
            <input
              type="text"
              value={values.identifier}
              onChange={(event) => handleChange('identifier', event.target.value)}
              placeholder="如 leo 或 admin@company.com"
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>密码</label>
            <input
              type="password"
              value={values.password}
              onChange={(event) => handleChange('password', event.target.value)}
              placeholder="请输入密码"
              style={inputStyle}
            />
          </div>

          <button type="submit" style={buttonStyle} disabled={isSubmitting}>
            {isSubmitting ? '登录中…' : '登录'}
          </button>
        </form>
      </div>
    </div>
  );
}
