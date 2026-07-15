import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { styles } from './styles';

function AddEquipmentModal({ categories, onClose, onAdded, fetchWithAuth }) {
  const [formData, setFormData] = useState({
    name: '', description: '', category_id: '', daily_rate: '', weekly_rate: '', monthly_rate: '',
    location: '', condition: 'good', status: 'available'
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetchWithAuth('/equipment/', { method: 'POST', body: JSON.stringify(formData) });
    setLoading(false);
    if (res && res.ok) { onAdded(); onClose(); }
  };

  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
        <div style={styles.modalHeader}>
          <h2 style={styles.modalTitle}>➕ Add New Equipment</h2>
          <button style={styles.closeBtn} onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div style={styles.formGroup}>
            <label style={styles.formLabel}>Equipment Name *</label>
            <input style={styles.formInput} value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.formLabel}>Description *</label>
            <textarea style={styles.formTextarea} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required />
          </div>
          <div style={styles.grid2}>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Category *</label>
              <select style={styles.formSelect} value={formData.category_id} onChange={e => setFormData({...formData, category_id: e.target.value})} required>
                <option value="">Select category</option>
                {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
              </select>
            </div>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Condition</label>
              <select style={styles.formSelect} value={formData.condition} onChange={e => setFormData({...formData, condition: e.target.value})}>
                <option value="excellent">Excellent</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
                <option value="poor">Poor</option>
              </select>
            </div>
          </div>
          <div style={styles.grid3}>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Daily Rate ($) *</label>
              <input style={styles.formInput} type="number" step="0.01" value={formData.daily_rate} onChange={e => setFormData({...formData, daily_rate: e.target.value})} required />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Weekly Rate ($)</label>
              <input style={styles.formInput} type="number" step="0.01" value={formData.weekly_rate} onChange={e => setFormData({...formData, weekly_rate: e.target.value})} />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Monthly Rate ($)</label>
              <input style={styles.formInput} type="number" step="0.01" value={formData.monthly_rate} onChange={e => setFormData({...formData, monthly_rate: e.target.value})} />
            </div>
          </div>
          <div style={styles.formGroup}>
            <label style={styles.formLabel}>Location *</label>
            <input style={styles.formInput} value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="e.g., Harare, Zimbabwe" required />
          </div>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
            <button type="button" style={styles.btnSecondary} onClick={onClose}>Cancel</button>
            <button type="submit" style={{...styles.btnPrimary, opacity: loading ? 0.7 : 1}} disabled={loading}>
              {loading ? 'Saving...' : 'Add Equipment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function EquipmentList() {
  const { fetchWithAuth } = useAuth();
  const [equipment, setEquipment] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', category: '', status: '', min_price: '', max_price: '' });
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => { loadEquipment(); loadCategories(); }, []);

  const loadEquipment = async () => {
    setLoading(true);
    const res = await fetchWithAuth('/equipment/');
    if (res) { const data = await res.json(); setEquipment(data.results || data); }
    setLoading(false);
  };

  const loadCategories = async () => {
    const res = await fetchWithAuth('/categories/');
    if (res) { const data = await res.json(); setCategories(data.results || data); }
  };

  const filteredEquipment = equipment.filter(eq => {
    const matchesSearch = !filters.search || eq.name.toLowerCase().includes(filters.search.toLowerCase());
    const matchesCategory = !filters.category || eq.category?.id === filters.category;
    const matchesStatus = !filters.status || eq.status === filters.status;
    const matchesMinPrice = !filters.min_price || eq.daily_rate >= parseFloat(filters.min_price);
    const matchesMaxPrice = !filters.max_price || eq.daily_rate <= parseFloat(filters.max_price);
    return matchesSearch && matchesCategory && matchesStatus && matchesMinPrice && matchesMaxPrice;
  });

  const getStatusBadge = (status) => {
    const styleMap = { available: styles.badgeAvailable, rented: styles.badgeRented, maintenance: styles.badgeMaintenance, unavailable: styles.badgeCancelled };
    return <span style={{...styles.badge, ...styleMap[status]}}>{status}</span>;
  };

  return (
    <div style={styles.dashboardContainer}>
      <div style={styles.dashboardHeader}>
        <h1 style={styles.dashboardTitle}>🚜 Equipment</h1>
        <p style={styles.dashboardSubtitle}>Browse and manage farm equipment</p>
      </div>
      <div style={styles.searchBar}>
        <input style={styles.searchInput} placeholder="🔍 Search equipment..." value={filters.search} onChange={e => setFilters({...filters, search: e.target.value})} />
        <select style={{...styles.formSelect, width: '160px'}} value={filters.category} onChange={e => setFilters({...filters, category: e.target.value})}>
          <option value="">All Categories</option>
          {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
        </select>
        <select style={{...styles.formSelect, width: '140px'}} value={filters.status} onChange={e => setFilters({...filters, status: e.target.value})}>
          <option value="">All Status</option>
          <option value="available">Available</option>
          <option value="rented">Rented</option>
          <option value="maintenance">Maintenance</option>
        </select>
        <input style={{...styles.formInput, width: '100px'}} type="number" placeholder="Min $" value={filters.min_price} onChange={e => setFilters({...filters, min_price: e.target.value})} />
        <input style={{...styles.formInput, width: '100px'}} type="number" placeholder="Max $" value={filters.max_price} onChange={e => setFilters({...filters, max_price: e.target.value})} />
        <button style={styles.btnPrimary} onClick={() => setShowAddModal(true)}>➕ Add Equipment</button>
      </div>
      {loading ? (
        <div style={styles.loadingContainer}><div style={styles.loadingSpinner}></div></div>
      ) : filteredEquipment.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyStateIcon}>🚜</div>
          <div style={styles.emptyStateTitle}>No equipment found</div>
          <p>Try adjusting your filters or add new equipment.</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {filteredEquipment.map(eq => (
            <div key={eq.id} style={styles.equipmentCard}>
              <div style={styles.equipmentImage}>
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '48px', backgroundColor: '#e8f5e9' }}>🚜</div>
              </div>
              <div style={styles.equipmentContent}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <h3 style={styles.equipmentName}>{eq.name}</h3>
                  {getStatusBadge(eq.status)}
                </div>
                <p style={styles.equipmentMeta}>📍 {eq.location} • {eq.category?.name}</p>
                <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '12px', lineHeight: '1.5' }}>{eq.description?.substring(0, 100)}...</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div><span style={styles.equipmentPrice}>${eq.daily_rate}</span><span style={styles.equipmentPriceUnit}>/day</span></div>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', color: '#ffc107' }}>⭐ {eq.rating}</span>
                    <span style={{ fontSize: '12px', color: '#6b7280' }}>({eq.review_count})</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {showAddModal && (
        <AddEquipmentModal categories={categories} onClose={() => setShowAddModal(false)} onAdded={loadEquipment} fetchWithAuth={fetchWithAuth} />
      )}
    </div>
  );
}
