import React, { useState } from 'react';
import { styles } from './styles';

const docSections = [
  { id: 'overview', title: '1. System Overview', content: 'FarmShare is a web-based platform that enables farmers to share agricultural equipment. The system connects equipment owners with farmers who need temporary access to machinery.', code: '// System Architecture
Frontend: React (Inline Styles)
Backend: Django REST API
Database: Oracle 19c
Authentication: JWT Tokens' },
  { id: 'auth', title: '2. Authentication & Authorization', content: 'Role-based access control with 4 user types: Admin, Farmer, Equipment Owner, and Staff.', code: '// JWT Authentication
POST /api/auth/login/ → Returns access + refresh tokens
POST /api/auth/register/ → Creates new user account
GET /api/users/me/ → Returns current user profile

// Roles determine access:
- admin: Full system access
- owner: Manage own equipment, approve bookings
- farmer: Browse, book, pay for equipment
- staff: View-only access to reports' },
  { id: 'equipment', title: '3. Equipment Management', content: 'Equipment owners can list their machinery with details, pricing, and availability status.', code: '// Equipment Model (Oracle Table: FARMSHARE_EQUIPMENT)
class Equipment(models.Model):
    name = models.CharField(max_length=200)
    category = models.ForeignKey(EquipmentCategory)
    owner = models.ForeignKey(User)
    daily_rate = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(choices=[
        ('available', 'Available'),
        ('rented', 'Rented'),
        ('maintenance', 'Under Maintenance')
    ])' },
  { id: 'booking', title: '4. Booking System', content: 'Farmers can browse available equipment and create booking requests. Owners approve or reject bookings.', code: '// Booking Workflow:
1. Farmer creates booking (status: pending)
2. Owner receives notification
3. Owner approves (status: approved) → Payment required
4. Payment completed (status: active)
5. Equipment returned (status: completed)' },
  { id: 'payment', title: '5. Payment Processing', content: 'Integrated payment system supporting multiple methods including mobile money, bank transfer, and cards.', code: '// Payment Model:
class Payment(models.Model):
    booking = models.OneToOneField(Booking)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    method = models.CharField(choices=[
        ('mobile_money', 'Mobile Money'),
        ('bank_transfer', 'Bank Transfer'),
        ('card', 'Credit/Debit Card'),
        ('cash', 'Cash on Delivery')
    ])' },
  { id: 'tracking', title: '6. Real-time Tracking', content: 'GPS-enabled equipment tracking and booking status updates throughout the rental lifecycle.', code: '// Equipment Location Tracking:
latitude = models.DecimalField(max_digits=10, decimal_places=7)
longitude = models.DecimalField(max_digits=10, decimal_places=7)

// Status Updates:
pending → approved → active → completed
     ↓         ↓
  rejected   cancelled' },
  { id: 'reviews', title: '7. Review & Rating System', content: 'Verified users can leave reviews and ratings after completing a booking.', code: '// Review Model:
class Review(models.Model):
    equipment = models.ForeignKey(Equipment)
    reviewer = models.ForeignKey(User)
    booking = models.ForeignKey(Booking)
    rating = models.IntegerField(1-5)
    comment = models.TextField()
    is_verified = models.BooleanField(default=False)' },
  { id: 'dashboard', title: '8. Dashboard & Analytics', content: 'Real-time KPIs, revenue charts, and equipment utilization metrics.', code: '// Dashboard Stats API:
GET /api/dashboard/stats/ → Returns:
{
    total_equipment: 45,
    total_bookings: 128,
    total_revenue: 45600.00,
    active_bookings: 12,
    pending_bookings: 8,
    monthly_revenue: [...],
    equipment_by_category: [...]
}' },
  { id: 'database', title: '9. Oracle Database Design', content: 'Normalized relational schema with 8 main tables and proper indexing.', code: '-- Oracle Tables:
FARMSHARE_USERS (UUID PK, username, email, role, ...)
FARMSHARE_CATEGORIES (UUID PK, name, description, ...)
FARMSHARE_EQUIPMENT (UUID PK, name, category_id FK, owner_id FK, ...)
FARMSHARE_BOOKINGS (UUID PK, equipment_id FK, farmer_id FK, ...)
FARMSHARE_PAYMENTS (UUID PK, booking_id FK, amount, ...)
FARMSHARE_REVIEWS (UUID PK, equipment_id FK, reviewer_id FK, ...)
FARMSHARE_AUDIT_LOGS (UUID PK, user_id FK, action, ...)
FARMSHARE_NOTIFICATIONS (UUID PK, user_id FK, type, ...)' },
  { id: 'security', title: '10. Security & Audit', content: 'Comprehensive security with JWT authentication, audit logging, and input validation.', code: '// Security Features:
- JWT token-based authentication
- Role-based access control (RBAC)
- CORS protection
- Input validation via Django serializers
- Audit logging for all actions
- SQL injection prevention (Django ORM)

// Audit Log:
class AuditLog(models.Model):
    user = models.ForeignKey(User)
    action = models.CharField(choices=[
        'create', 'update', 'delete', 
        'login', 'logout', 'booking', 'payment'
    ])
    entity_type = models.CharField(max_length=50)
    description = models.TextField()
    ip_address = models.GenericIPAddressField()' }
];

export default function Documentation() {
  const [activeSection, setActiveSection] = useState('overview');
  const activeDoc = docSections.find(d => d.id === activeSection);

  return (
    <div style={styles.mainLayout}>
      <div style={styles.sidebar}>
        <div style={styles.sidebarSection}>Documentation</div>
        {docSections.map(section => (
          <button key={section.id} onClick={() => setActiveSection(section.id)}
            style={{...styles.sidebarItem, ...(activeSection === section.id ? styles.sidebarItemActive : {})}}>
            {section.title}
          </button>
        ))}
      </div>
      <div style={styles.contentArea}>
        <div style={styles.card}>
          <h1 style={{...styles.dashboardTitle, marginBottom: '16px'}}>{activeDoc?.title}</h1>
          <p style={{ fontSize: '15px', lineHeight: '1.7', color: '#4a4a6a', marginBottom: '24px' }}>{activeDoc?.content}</p>
          <div style={{ backgroundColor: '#1a1a2e', borderRadius: '12px', padding: '20px', overflow: 'auto' }}>
            <pre style={{ margin: 0, color: '#e8f5e9', fontSize: '13px', lineHeight: '1.6', fontFamily: 'monospace' }}>{activeDoc?.code}</pre>
          </div>
        </div>
      </div>
    </div>
  );
}
