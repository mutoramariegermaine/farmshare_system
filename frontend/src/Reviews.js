import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { styles } from './styles';

export default function Reviews() {
  const { fetchWithAuth } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadReviews(); }, []);

  const loadReviews = async () => {
    setLoading(true);
    const res = await fetchWithAuth('/reviews/');
    if (res) { const data = await res.json(); setReviews(data.results || data); }
    setLoading(false);
  };

  return (
    <div style={styles.dashboardContainer}>
      <div style={styles.dashboardHeader}>
        <h1 style={styles.dashboardTitle}>⭐ Reviews</h1>
        <p style={styles.dashboardSubtitle}>Customer feedback and ratings</p>
      </div>
      {loading ? (
        <div style={styles.loadingContainer}><div style={styles.loadingSpinner}></div></div>
      ) : (
        <div style={styles.grid}>
          {reviews.map(review => (
            <div key={review.id} style={styles.card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#1a5f2a', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700' }}>
                    {review.reviewer?.first_name?.[0] || '?'}
                  </div>
                  <div>
                    <div style={{ fontWeight: '600', fontSize: '14px' }}>{review.reviewer?.first_name || review.reviewer?.username}</div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>{review.created_at?.split('T')[0]}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '2px' }}>
                  {[...Array(5)].map((_, i) => (
                    <span key={i} style={{ fontSize: '16px', color: i < review.rating ? '#ffc107' : '#e9ecef' }}>★</span>
                  ))}
                </div>
              </div>
              <p style={{ fontSize: '14px', color: '#4a4a6a', lineHeight: '1.6', marginBottom: '12px' }}>{review.comment}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid #e9ecef' }}>
                <span style={{ fontSize: '13px', color: '#6b7280' }}>📦 {review.equipment?.name}</span>
                {review.is_verified && <span style={{...styles.badge, ...styles.badgeAvailable, fontSize: '11px' }}>✓ Verified</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
