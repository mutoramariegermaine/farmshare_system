import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { styles } from './styles';

export default function Payments() {
  const { fetchWithAuth } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadPayments(); }, []);

  const loadPayments = async () => {
    setLoading(true);
    const res = await fetchWithAuth('/payments/');
    if (res) { const data = await res.json(); setPayments(data.results || data); }
    setLoading(false);
  };

  const handleProcess = async (id) => {
    const res = await fetchWithAuth(`/payments/${id}/process/`, { method: 'POST' });
    if (res && res.ok) loadPayments();
  };

  const getStatusBadge = (status) => {
    const styleMap = { completed: styles.badgeAvailable, pending: styles.badgePending, failed: styles.badgeCancelled, refunded: styles.badgeRented };
    return <span style={{...styles.badge, ...styleMap[status]}}>{status}</span>;
  };

  return (
    <div style={styles.dashboardContainer}>
      <div style={styles.dashboardHeader}>
        <h1 style={styles.dashboardTitle}>💳 Payments</h1>
        <p style={styles.dashboardSubtitle}>Manage and track all payments</p>
      </div>
      {loading ? (
        <div style={styles.loadingContainer}><div style={styles.loadingSpinner}></div></div>
      ) : (
        <div style={styles.card}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.tableHeader}>Transaction ID</th>
                <th style={styles.tableHeader}>Equipment</th>
                <th style={styles.tableHeader}>Amount</th>
                <th style={styles.tableHeader}>Method</th>
                <th style={styles.tableHeader}>Status</th>
                <th style={styles.tableHeader}>Date</th>
                <th style={styles.tableHeader}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.map(payment => (
                <tr key={payment.id} style={styles.tableRow}>
                  <td style={styles.tableCell}><code style={{ fontSize: '12px', backgroundColor: '#f8f9fa', padding: '4px 8px', borderRadius: '4px' }}>{payment.transaction_id}</code></td>
                  <td style={styles.tableCell}>{payment.booking?.equipment?.name}</td>
                  <td style={styles.tableCell}><strong>${payment.amount?.toLocaleString()}</strong></td>
                  <td style={styles.tableCell}>{payment.method?.replace('_', ' ')}</td>
                  <td style={styles.tableCell}>{getStatusBadge(payment.status)}</td>
                  <td style={styles.tableCell}>{payment.created_at?.split('T')[0]}</td>
                  <td style={styles.tableCell}>
                    {payment.status === 'pending' && (
                      <button style={{...styles.btnSuccess, ...styles.btnSmall}} onClick={() => handleProcess(payment.id)}>Pay Now</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
