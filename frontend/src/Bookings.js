import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { styles } from './styles';

function CreateBookingModal({ equipment, onClose, onCreated, fetchWithAuth }) {
  const [formData, setFormData] = useState({ equipment_id: '', start_date: '', end_date: '', purpose: '', delivery_required: false, delivery_address: '' });
  const [selectedEq, setSelectedEq] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleEquipmentChange = (eqId) => {
    setFormData({...formData, equipment_id: eqId});
    setSelectedEq(equipment.find(e => e.id === eqId));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetchWithAuth('/bookings/', { method: 'POST', body: JSON.stringify(formData) });
    setLoading(false);
    if (res && res.ok) { onCreated(); onClose(); }
  };

  const calculateTotal = () => {
    if (!selectedEq || !formData.start_date || !formData.end_date) return 0;
    const start = new Date(formData.start_date);
    const end = new Date(formData.end_date);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
    return days * selectedEq.daily_rate;
  };

  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
        <div style={styles.modalHeader}>
          <h2 style={styles.modalTitle}>📅 Create New Booking</h2>
          <button style={styles.closeBtn} onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div style={styles.formGroup}>
            <label style={styles.formLabel}>Select Equipment *</label>
            <select style={styles.formSelect} value={formData.equipment_id} onChange={e => handleEquipmentChange(e.target.value)} required>
              <option value="">Choose equipment...</option>
              {equipment.map(eq => <option key={eq.id} value={eq.id}>{eq.name} - ${eq.daily_rate}/day - {eq.location}</option>)}
            </select>
          </div>
          {selectedEq && (
            <div style={{ padding: '12px', backgroundColor: '#e8f5e9', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
              <strong>{selectedEq.name}</strong> • ${selectedEq.daily_rate}/day • {selectedEq.location}
            </div>
          )}
          <div style={styles.grid2}>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Start Date *</label>
              <input style={styles.formInput} type="date" value={formData.start_date} onChange={e => setFormData({...formData, start_date: e.target.value})} required />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>End Date *</label>
              <input style={styles.formInput} type="date" value={formData.end_date} onChange={e => setFormData({...formData, end_date: e.target.value})} required />
            </div>
          </div>
          <div style={styles.formGroup}>
            <label style={styles.formLabel}>Purpose</label>
            <textarea style={styles.formTextarea} value={formData.purpose} onChange={e => setFormData({...formData, purpose: e.target.value})} placeholder="Describe how you plan to use this equipment..." />
          </div>
          <div style={{ padding: '16px', backgroundColor: '#f8f9fa', borderRadius: '8px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
              <span>Estimated Total:</span>
              <span style={{ fontWeight: '700', fontSize: '18px', color: '#1a5f2a' }}>${calculateTotal().toLocaleString()}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button type="button" style={styles.btnSecondary} onClick={onClose}>Cancel</button>
            <button type="submit" style={{...styles.btnPrimary, opacity: loading ? 0.7 : 1}} disabled={loading}>
              {loading ? 'Creating...' : 'Create Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Bookings() {
  const { fetchWithAuth, user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [equipment, setEquipment] = useState([]);

  useEffect(() => { loadBookings(); loadEquipment(); }, []);

  const loadBookings = async () => {
    setLoading(true);
    const res = await fetchWithAuth('/bookings/');
    if (res) { const data = await res.json(); setBookings(data.results || data); }
    setLoading(false);
  };

  const loadEquipment = async () => {
    const res = await fetchWithAuth('/equipment/?status=available');
    if (res) { const data = await res.json(); setEquipment(data.results || data); }
  };

  const handleAction = async (id, action) => {
    const res = await fetchWithAuth(`/bookings/${id}/${action}/`, { method: 'POST' });
    if (res && res.ok) loadBookings();
  };

  const getStatusBadge = (status) => {
    const styleMap = { pending: styles.badgePending, approved: styles.badgeApproved, active: styles.badgeAvailable, completed: styles.badgeCompleted, cancelled: styles.badgeCancelled, rejected: styles.badgeCancelled };
    return <span style={{...styles.badge, ...styleMap[status]}}>{status}</span>;
  };

  return (
    <div style={styles.dashboardContainer}>
      <div style={styles.dashboardHeader}>
        <h1 style={styles.dashboardTitle}>📅 Bookings</h1>
        <p style={styles.dashboardSubtitle}>Manage equipment bookings and reservations</p>
      </div>
      <div style={{ marginBottom: '20px' }}>
        <button style={styles.btnPrimary} onClick={() => setShowCreateModal(true)}>📅 New Booking</button>
      </div>
      {loading ? (
        <div style={styles.loadingContainer}><div style={styles.loadingSpinner}></div></div>
      ) : (
        <div style={styles.card}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.tableHeader}>Equipment</th>
                <th style={styles.tableHeader}>Farmer</th>
                <th style={styles.tableHeader}>Period</th>
                <th style={styles.tableHeader}>Amount</th>
                <th style={styles.tableHeader}>Status</th>
                <th style={styles.tableHeader}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(booking => (
                <tr key={booking.id} style={styles.tableRow}>
                  <td style={styles.tableCell}><strong>{booking.equipment?.name}</strong></td>
                  <td style={styles.tableCell}>{booking.farmer?.first_name || booking.farmer?.username}</td>
                  <td style={styles.tableCell}>{booking.start_date} → {booking.end_date}</td>
                  <td style={styles.tableCell}>${booking.total_amount?.toLocaleString()}</td>
                  <td style={styles.tableCell}>{getStatusBadge(booking.status)}</td>
                  <td style={styles.tableCell}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {booking.status === 'pending' && user?.role === 'owner' && (
                        <>
                          <button style={{...styles.btnSuccess, ...styles.btnSmall}} onClick={() => handleAction(booking.id, 'approve')}>✓</button>
                          <button style={{...styles.btnDanger, ...styles.btnSmall}} onClick={() => handleAction(booking.id, 'reject')}>✗</button>
                        </>
                      )}
                      {booking.status === 'active' && (
                        <button style={{...styles.btnPrimary, ...styles.btnSmall}} onClick={() => handleAction(booking.id, 'complete')}>Complete</button>
                      )}
                      {(booking.status === 'pending' || booking.status === 'approved') && (
                        <button style={{...styles.btnDanger, ...styles.btnSmall}} onClick={() => handleAction(booking.id, 'cancel')}>Cancel</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {showCreateModal && (
        <CreateBookingModal equipment={equipment} onClose={() => setShowCreateModal(false)} onCreated={loadBookings} fetchWithAuth={fetchWithAuth} />
      )}
    </div>
  );
}
