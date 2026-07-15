import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { styles } from './styles';

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    username: '', password: '', email: '', first_name: '', last_name: '',
    role: 'farmer', phone: '', location: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    let result;
    if (isLogin) {
      result = await login(formData.username, formData.password);
    } else {
      result = await register(formData);
    }
    setLoading(false);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
  };

  const roles = [
    { value: 'farmer', label: '👨‍🌾 Farmer' },
    { value: 'owner', label: '🚜 Equipment Owner' },
    { value: 'admin', label: '⚙️ Administrator' },
    { value: 'staff', label: '👤 Staff' },
  ];

  return (
    <div style={styles.loginContainer}>
      <div style={styles.loginCard}>
        <div style={styles.loginLogo}>🌾</div>
        <h1 style={styles.loginTitle}>FarmShare</h1>
        <p style={styles.loginSubtitle}>
          {isLogin ? 'Sign in to access your account' : 'Create a new account'}
        </p>
        {error && <div style={{...styles.alert, ...styles.alertError}}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div style={styles.formGroup}>
            <label style={styles.formLabel}>Username</label>
            <input style={styles.formInput} type="text" value={formData.username}
              onChange={e => setFormData({...formData, username: e.target.value})} required
              placeholder="Enter your username" />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.formLabel}>Password</label>
            <input style={styles.formInput} type="password" value={formData.password}
              onChange={e => setFormData({...formData, password: e.target.value})} required
              placeholder="Enter your password" />
          </div>
          {!isLogin && (
            <>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Email</label>
                <input style={styles.formInput} type="email" value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})} required
                  placeholder="your@email.com" />
              </div>
              <div style={styles.grid2}>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>First Name</label>
                  <input style={styles.formInput} type="text" value={formData.first_name}
                    onChange={e => setFormData({...formData, first_name: e.target.value})} placeholder="John" />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Last Name</label>
                  <input style={styles.formInput} type="text" value={formData.last_name}
                    onChange={e => setFormData({...formData, last_name: e.target.value})} placeholder="Doe" />
                </div>
              </div>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Role</label>
                <select style={styles.formSelect} value={formData.role}
                  onChange={e => setFormData({...formData, role: e.target.value})}>
                  {roles.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </div>
              <div style={styles.grid2}>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Phone</label>
                  <input style={styles.formInput} type="tel" value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="+263..." />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Location</label>
                  <input style={styles.formInput} type="text" value={formData.location}
                    onChange={e => setFormData({...formData, location: e.target.value})} placeholder="Harare, Zimbabwe" />
                </div>
              </div>
            </>
          )}
          <button type="submit"
            style={{...styles.btnPrimary, width: '100%', marginTop: '8px', opacity: loading ? 0.7 : 1}}
            disabled={loading}>
            {loading ? 'Please wait...' : (isLogin ? 'Sign In' : 'Create Account')}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#6b7280' }}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button onClick={() => setIsLogin(!isLogin)}
            style={{ background: 'none', border: 'none', color: '#1a5f2a', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}>
            {isLogin ? 'Sign Up' : 'Sign In'}
          </button>
        </p>
      </div>
    </div>
  );
}
