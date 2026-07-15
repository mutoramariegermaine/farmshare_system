import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { styles } from './styles';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/dashboard', label: '📊 Dashboard', roles: ['admin', 'owner', 'farmer', 'staff'] },
    { path: '/equipment', label: '🚜 Equipment', roles: ['admin', 'owner', 'farmer', 'staff'] },
    { path: '/bookings', label: '📅 Bookings', roles: ['admin', 'owner', 'farmer', 'staff'] },
    { path: '/payments', label: '💳 Payments', roles: ['admin', 'owner', 'farmer'] },
    { path: '/reviews', label: '⭐ Reviews', roles: ['admin', 'owner', 'farmer'] },
    { path: '/documentation', label: '📚 Documentation', roles: ['admin', 'owner', 'farmer', 'staff'] },
  ];

  const filteredNavItems = navItems.filter(item => item.roles.includes(user?.role));

  return (
    <nav style={styles.navbar}>
      <div style={styles.navBrand}>
        <span>🌾</span>
        <span>FarmShare</span>
      </div>
      <div style={styles.navLinks}>
        {filteredNavItems.map(item => (
          <Link key={item.path} to={item.path} style={styles.navLink}>
            {item.label}
          </Link>
        ))}
        <div style={{ position: 'relative' }}>
          <button onClick={() => setShowDropdown(!showDropdown)}
            style={{...styles.navLink, display: 'flex', alignItems: 'center', gap: '6px', background: 'none'}}>
            <span style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' }}>
              {user?.first_name?.[0] || user?.username?.[0] || '👤'}
            </span>
            <span>{user?.first_name || user?.username}</span>
            <span>▼</span>
          </button>
          {showDropdown && (
            <div style={{ position: 'absolute', right: 0, top: '100%', marginTop: '8px', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 4px 20px rgba(0,0,0,0.15)', minWidth: '180px', zIndex: 100, overflow: 'hidden' }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid #e9ecef', fontSize: '13px', color: '#6b7280' }}>
                Signed in as <strong style={{ color: '#1a1a2e' }}>{user?.role}</strong>
              </div>
              <button onClick={handleLogout}
                style={{ width: '100%', padding: '12px 16px', border: 'none', background: 'none', textAlign: 'left', cursor: 'pointer', fontSize: '14px', color: '#dc3545', display: 'flex', alignItems: 'center', gap: '8px' }}>
                🚪 Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
