import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { styles } from './styles';

export default function Dashboard() {
  const { fetchWithAuth, user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      const res = await fetchWithAuth('/dashboard/stats/');
      if (res) {
        const data = await res.json();
        setStats(data);
      }
      setLoading(false);
    };
    loadStats();
  }, [fetchWithAuth]);

  if (loading) return (
    <div style={styles.dashboardContainer}>
      <div style={styles.loadingContainer}><div style={styles.loadingSpinner}></div></div>
    </div>
  );

  const statCards = [
    { label: 'Total Equipment', value: stats?.total_equipment || 0, icon: '🚜', color: '#1a5f2a', bg: '#e8f5e9' },
    { label: 'Total Bookings', value: stats?.total_bookings || 0, icon: '📅', color: '#0d6efd', bg: '#e7f1ff' },
    { label: 'Total Revenue', value: `$${(stats?.total_revenue || 0).toLocaleString()}`, icon: '💰', color: '#198754', bg: '#d1e7dd' },
    { label: 'Active Bookings', value: stats?.active_bookings || 0, icon: '✅', color: '#ffc107', bg: '#fff3cd' },
    { label: 'Pending', value: stats?.pending_bookings || 0, icon: '⏳', color: '#dc3545', bg: '#f8d7da' },
    { label: 'Users', value: stats?.total_users || 0, icon: '👥', color: '#6f42c1', bg: '#e2d9f3' },
  ];

  return (
    <div style={styles.dashboardContainer}>
      <div style={styles.dashboardHeader}>
        <h1 style={styles.dashboardTitle}>Welcome back, {user?.first_name || user?.username}! 👋</h1>
        <p style={styles.dashboardSubtitle}>Here's what's happening with your farm equipment sharing platform.</p>
      </div>
      <div style={styles.grid}>
        {statCards.map((stat, i) => (
          <div key={i} style={styles.statCard}>
            <div style={{...styles.statIcon, backgroundColor: stat.bg, color: stat.color}}>{stat.icon}</div>
            <div style={styles.statLabel}>{stat.label}</div>
            <div style={styles.statValue}>{stat.value}</div>
          </div>
        ))}
      </div>
      <div style={{...styles.grid2, marginTop: '24px'}}>
        <div style={styles.card}>
          <div style={styles.cardHeader}><h3 style={styles.cardTitle}>📈 Monthly Revenue</h3></div>
          <div style={{ height: '300px', backgroundColor: '#f8f9fa', borderRadius: '8px', padding: '20px' }}>
            {stats?.monthly_revenue?.map((m, i) => (
              <div key={i} style={{ marginBottom: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '13px' }}>
                  <span>{m.month}</span><span style={{ fontWeight: '600' }}>${m.revenue.toLocaleString()}</span>
                </div>
                <div style={{ height: '8px', backgroundColor: '#e9ecef', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${Math.min((m.revenue / Math.max(...stats.monthly_revenue.map(x => x.revenue || 1))) * 100, 100)}%`, backgroundColor: '#1a5f2a', borderRadius: '4px' }}></div>
                </div>
              </div>
            )) || <p style={{ color: '#6b7280' }}>No revenue data</p>}
          </div>
        </div>
        <div style={styles.card}>
          <div style={styles.cardHeader}><h3 style={styles.cardTitle}>🏆 Top Equipment</h3></div>
          <div style={{ height: '300px', backgroundColor: '#f8f9fa', borderRadius: '8px', padding: '20px' }}>
            {stats?.top_equipment?.map((eq, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px', padding: '10px', backgroundColor: 'white', borderRadius: '8px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#1a5f2a', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '14px' }}>{i + 1}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: '600', fontSize: '14px' }}>{eq.name}</div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>{eq.bookings} bookings</div>
                </div>
                <div style={{ fontWeight: '700', color: '#1a5f2a', fontSize: '14px' }}>${eq.revenue.toLocaleString()}</div>
              </div>
            )) || <p style={{ color: '#6b7280' }}>No equipment data</p>}
          </div>
        </div>
      </div>
      <div style={{ marginTop: '24px' }}>
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>📋 Recent Bookings</h3>
            <Link to="/bookings" style={{...styles.btnSecondary, ...styles.btnSmall, textDecoration: 'none'}}>View All</Link>
          </div>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.tableHeader}>Equipment</th>
                <th style={styles.tableHeader}>Farmer</th>
                <th style={styles.tableHeader}>Amount</th>
                <th style={styles.tableHeader}>Status</th>
                <th style={styles.tableHeader}>Date</th>
              </tr>
            </thead>
            <tbody>
              {stats?.recent_bookings?.map((booking, i) => (
                <tr key={i} style={styles.tableRow}>
                  <td style={styles.tableCell}><strong>{booking.equipment}</strong></td>
                  <td style={styles.tableCell}>{booking.farmer}</td>
                  <td style={styles.tableCell}>${booking.amount.toLocaleString()}</td>
                  <td style={styles.tableCell}>
                    <span style={{...styles.badge, ...(booking.status === 'completed' ? styles.badgeCompleted : booking.status === 'approved' ? styles.badgeApproved : booking.status === 'pending' ? styles.badgePending : styles.badgeCancelled)}}>{booking.status}</span>
                  </td>
                  <td style={styles.tableCell}>{booking.date}</td>
                </tr>
              )) || <tr><td colSpan="5" style={{...styles.tableCell, textAlign: 'center', color: '#6b7280'}}>No recent bookings</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      <div style={{ marginTop: '24px' }}>
        <div style={styles.card}>
          <div style={styles.cardHeader}><h3 style={styles.cardTitle}>📊 Equipment by Category</h3></div>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            {stats?.equipment_by_category?.map((cat, i) => (
              <div key={i} style={{ flex: '1', minWidth: '150px', padding: '16px', backgroundColor: '#f8f9fa', borderRadius: '8px', textAlign: 'center' }}>
                <div style={{ fontSize: '24px', fontWeight: '700', color: '#1a5f2a' }}>{cat.count}</div>
                <div style={{ fontSize: '13px', color: '#6b7280', marginTop: '4px' }}>{cat.name}</div>
              </div>
            )) || <p style={{ color: '#6b7280' }}>No category data</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
