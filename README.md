# 🚀 Enterprise Vendor Portal

A comprehensive, enterprise-grade vendor management system built with modern web technologies. This portal facilitates seamless collaboration between administrators and vendors through automated workflows, real-time dashboards, and secure document management.

## 📖 Quick Links

- **[Complete Setup & Launch Guide](./SETUP.md)** - Step-by-step instructions for running the application
- **[Quick Start](#-quick-start)** - Brief setup overview
- **[API Documentation](#-api-endpoints)** - Complete API reference
- **[Architecture](#-architecture)** - System design and technology stack

## 🎯 Overview

**Vendor Portal** is a full-stack web application that streamlines vendor management, order processing, invoice handling, and payment tracking. Built for scalability and security, it features role-based access control, automated workflows, and stunning visual design with a Three.js galaxy background.

### 🌟 Key Features

- **🔐 Role-Based Access Control** - Admin and Vendor user roles with specific permissions
- **📋 Automated Order-to-Invoice Workflow** - Orders automatically generate invoices
- **💰 Complete Payment Tracking** - Full audit trail from order creation to payment confirmation
- **📊 Real-Time Dashboards** - Live metrics and analytics for both admins and vendors
- **📎 Document Management** - Secure file upload and attachment handling
- **🌌 Stunning UI/UX** - Glass morphism design with Three.js animated backgrounds
- **🔒 Enterprise Security** - JWT authentication, rate limiting, CORS protection
- **📱 Responsive Design** - Works seamlessly across all device sizes
- **🚀 High Performance** - Optimized with lazy loading and efficient state management

## 🔐 Authentication Pipeline & Dual Role System

### JWT Authentication Flow
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Login Request │───►│  Verify Creds   │───►│  Generate Tokens│
│ (email/password)│    │ (bcrypt compare) │    │ (JWT + Refresh) │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                                        │
                                                        ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  Store Refresh  │◄───│  Return Tokens  │◄───│  Store in DB    │
│  Token in DB    │    │  to Frontend    │    │ (refresh_tokens)│
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
                    ┌─────────────────┐
                    │  Frontend Saves │
                    │  Access Token   │
                    │  in Memory      │
                    └─────────────────┘
```

### Token Lifecycle Management
- **Access Token**: Short-lived (24h), stored in memory, sent with each API request
- **Refresh Token**: Long-lived (7d), stored in database, used to generate new access tokens
- **Automatic Refresh**: Frontend automatically refreshes tokens when access token expires
- **Secure Storage**: Refresh tokens hashed in database, never exposed to client

### Dual Role System Architecture

#### Role Definitions
```typescript
enum UserRole {
  ADMIN        // Full system access, manages vendors and orders
  VENDOR_USER  // Limited access, manages own orders and invoices
}
```

#### Permission Matrix
| Feature | Admin | Vendor |
|---------|-------|--------|
| Create Orders | ✅ | ❌ |
| View All Orders | ✅ | Own Only |
| Approve Orders | ✅ | ❌ |
| Confirm Orders | ❌ | ✅ |
| Mark Order Complete | ❌ | ✅ |
| Create Invoices | ✅ | ✅ |
| View All Invoices | ✅ | Own Only |
| Approve Invoices | ✅ | ❌ |
| Mark Invoice Paid | ✅ | ❌ |
| Confirm Payment | ❌ | ✅ |
| Manage Vendors | ✅ | ❌ |
| View Dashboard | ✅ | ✅ |
| Upload Attachments | ✅ | ✅ |

### Authentication Middleware Stack
```typescript
// 1. JWT Token Validation
const authenticateToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access denied' });
  
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = user;
    next();
  });
};

// 2. Role Authorization
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
};

// 3. Resource Access Control
const ensureOrderAccess = async (orderId, user) => {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  
  if (user.role === 'ADMIN') return true; // Admin can access all
  if (user.role === 'VENDOR_USER' && order.vendorId === user.vendorId) return true;
  
  throw new AppError('Access denied to this resource', 403);
};
```

## 🏗️ Architecture

### System Overview
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │   Database      │
│   React + Vite  │◄──►│ Express + TS    │◄──►│     MySQL       │
│   Port 5173     │    │   Port 8000     │    │   Port 3001     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │  External Svcs  │
                    │ Redis + RabbitMQ│
                    └─────────────────┘
```

### Technology Stack

#### 🖥️ Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MySQL with Prisma ORM
- **Authentication**: JWT (Access + Refresh tokens)
- **Security**: Helmet, CORS, Rate Limiting, bcrypt
- **File Handling**: Multer for uploads
- **Logging**: Morgan + Winston
- **Messaging**: RabbitMQ (configured)
- **Caching**: Redis (optional)

#### 🎨 Frontend
- **Framework**: React 19.x
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion + Three.js
- **UI Components**: Headless UI + Heroicons
- **Charts**: Recharts
- **HTTP Client**: Axios
- **State Management**: React Context + Custom Hooks

#### 🗄️ Database Schema
- **Users**: Role-based authentication and authorization
- **Vendors**: Complete vendor lifecycle management
- **Orders**: Full order workflow with status tracking
- **Invoices**: Automated invoice generation and approval
- **Attachments**: Secure document management
- **Activity Logs**: Complete audit trail
- **Refresh Tokens**: Secure token management

## 📊 Enterprise Business Pipeline

### Complete Order-to-Payment Pipeline

#### Phase 1: Order Initiation (Admin Role)
```
👤 ADMIN ACTIONS:
├── Create Order Form
│   ├── Select Vendor (from approved vendors)
│   ├── Define Scope (title, description, amount)
│   ├── Set Timeline (due date, milestones)
│   └── Add Reference Code (PO-XXXX-XXXX)
│
├── Order Creation Triggers:
│   ├── 🔄 Database Transaction Starts
│   ├── 📋 Order Record Created (status: AWAITING_VENDOR)
│   ├── 📄 Invoice Auto-Generated (status: SUBMITTED)
│   ├── 🔗 Order-Invoice Relationship Established
│   ├── 📧 Vendor Notification Sent
│   └── ✅ Transaction Committed
│
└── Initial State:
    ├── Order: AWAITING_VENDOR
    ├── Invoice: SUBMITTED
    └── Audit: Creation timestamp logged
```

#### Phase 2: Vendor Acknowledgment (Vendor Role)
```
👨‍💼 VENDOR ACTIONS:
├── Receive Order Notification
│   ├── View Order Details in Dashboard
│   ├── Review Scope and Requirements
│   ├── Assess Timeline Feasibility
│   └── Access Related Documents
│
├── Vendor Confirmation Process:
│   ├── Click "Confirm Order" Button
│   ├── 🔄 Status Validation (must be AWAITING_VENDOR)
│   ├── 📝 Update Order Status: IN_PROGRESS
│   ├── ⏰ Record vendorConfirmedAt Timestamp
│   └── 📧 Admin Notification Sent
│
└── Active State:
    ├── Order: IN_PROGRESS
    ├── Invoice: SUBMITTED
    └── Vendor: Committed to delivery
```

#### Phase 3: Work Execution & Completion (Vendor Role)
```
👨‍💼 VENDOR EXECUTION:
├── Work Progress Tracking
│   ├── Internal milestone management
│   ├── Document preparation
│   ├── Quality assurance checks
│   └── Deliverable finalization
│
├── Completion Submission:
│   ├── Click "Mark Complete" Button
│   ├── 🔄 Status Validation (must be IN_PROGRESS)
│   ├── 📝 Update Order Status: AWAITING_APPROVAL
│   ├── ⏰ Record vendorCompletedAt Timestamp
│   ├── 📧 Admin Review Request Sent
│   └── 🔒 Order Locked from Vendor Changes
│
└── Review State:
    ├── Order: AWAITING_APPROVAL
    ├── Invoice: SUBMITTED
    └── Admin: Pending review required
```

#### Phase 4: Admin Review & Approval (Admin Role)
```
👤 ADMIN REVIEW:
├── Order Verification Process
│   ├── Review Delivered Work
│   ├── Validate Against Requirements
│   ├── Check Quality Standards
│   └── Assess Completion Criteria
│
├── Approval Decision:
│   ├── Option A: Approve Order
│   │   ├── 📝 Update Order Status: COMPLETED
│   │   ├── ⏰ Record Approval Timestamp
│   │   └── 🔄 Trigger Payment Process
│   │
│   └── Option B: Request Changes
│       ├── 📝 Update Order Status: IN_PROGRESS
│       ├── 💬 Add Review Comments
│       └── 📧 Notify Vendor of Changes
│
└── Approved State:
    ├── Order: COMPLETED
    ├── Invoice: SUBMITTED → UNDER_REVIEW
    └── Payment: Process initiated
```

#### Phase 5: Payment Processing (Admin Role)
```
👤 ADMIN PAYMENT:
├── Invoice Review Process
│   ├── Verify Invoice Amount vs Order Amount
│   ├── Check Vendor Payment Details
│   ├── Validate Tax Information
│   └── Prepare Payment Authorization
│
├── Payment Execution:
│   ├── Process Payment (External System)
│   ├── 📝 Update Invoice Status: PAID
│   ├── ⏰ Record paidAt Timestamp
│   ├── 📧 Payment Confirmation to Vendor
│   └── 📊 Update Financial Dashboards
│
└── Payment State:
    ├── Order: COMPLETED
    ├── Invoice: PAID
    └── Vendor: Payment notification sent
```

#### Phase 6: Vendor Payment Confirmation (Vendor Role)
```
👨‍💼 VENDOR CONFIRMATION:
├── Payment Verification
│   ├── Check Bank Account/Payment System
│   ├── Validate Payment Amount
│   ├── Confirm Payment Reference
│   └── Verify Payment Date
│
├── Confirmation Process:
│   ├── Click "Confirm Payment Received"
│   ├── 📝 Update vendorPaymentConfirmedAt
│   ├── 🎉 Mark Workflow as COMPLETE
│   ├── 📧 Final Confirmation to Admin
│   └── 📊 Update Success Metrics
│
└── Final State:
    ├── Order: COMPLETED ✅
    ├── Invoice: PAID ✅
    ├── Payment: CONFIRMED ✅
    └── Workflow: COMPLETE 🎉
```

### Pipeline Status Tracking

#### Order Status Progression
```
NEW → AWAITING_VENDOR → IN_PROGRESS → AWAITING_APPROVAL → COMPLETED → ARCHIVED
  ↑           ↑              ↑              ↑              ↑
Admin      Vendor         Vendor         Admin         System
Create     Confirm        Complete       Approve       Archive
```

#### Invoice Status Progression
```
SUBMITTED → UNDER_REVIEW → APPROVED → PAID → CONFIRMED
    ↑           ↑           ↑         ↑         ↑
 Auto-gen    Admin       Admin     Admin    Vendor
 (Order)     Review      Approve   Payment   Confirm
```

### Audit Trail & Timestamps

Every action in the pipeline is tracked with:
- **Who**: User ID and role
- **What**: Action performed
- **When**: Precise timestamp
- **Where**: IP address and session info
- **Why**: Business context and references

```sql
Activity Log Structure:
├── id: Unique identifier
├── userId: Who performed the action
├── action: What was done (ORDER_CREATED, STATUS_UPDATED, etc.)
├── entityType: What was affected (Order, Invoice, Vendor)
├── entityId: Specific record affected
├── oldValue: Previous state (JSON)
├── newValue: New state (JSON)
├── ipAddress: Request origin
├── userAgent: Client information
├── performedAt: Timestamp
└── metadata: Additional context (JSON)
```

## 🚀 Quick Start

> **📘 For detailed setup instructions with troubleshooting, see [SETUP.md](./SETUP.md)**

### Prerequisites
- Node.js (v16+)
- MySQL (v8.0+)
- npm or yarn

### Installation

#### 1. Clone Repository
```bash
git clone <repository-url>
cd Vendor-Portal
```

#### 2. Backend Setup
```bash
cd backend
npm install
```

Create `.env` file:
```env
# Database
DATABASE_URL="mysql://root:password@localhost:3306/vendor_portal"

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=24h

# Server
NODE_ENV=development
PORT=8000

# CORS (comma-separated for multiple origins)
CORS_ORIGIN=http://localhost:5173,http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads

# Optional Services
REDIS_URL=redis://localhost:6379
RABBITMQ_URL=amqp://localhost:5672
```

#### 3. Database Setup
```bash
# Create database
mysql -u root -p -e "CREATE DATABASE vendor_portal;"

# Push schema to database
npx prisma db push

# Generate Prisma client
npx prisma generate

# Create admin user
npm run seed:admin
```

#### 4. Frontend Setup
```bash
cd ../frontend
npm install
```

### Running the Application

#### Start Backend (Terminal 1)
```bash
cd backend
npm run dev
```
Server runs on: http://localhost:8000

#### Start Frontend (Terminal 2)
```bash
cd frontend
npm run dev
```
Application runs on: http://localhost:5173

### 🎯 One-Command Quick Start

After initial setup, start both servers:

**PowerShell:**
```powershell
# Terminal 1
cd backend; npm run dev

# Terminal 2 (new window)
cd frontend; npm run dev
```

**Need Help?** See the [complete setup guide](./SETUP.md) for detailed instructions and troubleshooting

## 🎮 Default Credentials

### Admin Account
- **Email**: `admin@vendor-nexus.demo`
- **Password**: `Admin123!`

### Test Vendor Account
- **Email**: `test1234@gmail.com`
- **Password**: `vendor123`

## 📁 Project Structure

```
Vendor-Portal/
├── backend/
│   ├── src/
│   │   ├── controllers/        # Business logic controllers
│   │   │   ├── authController.ts
│   │   │   ├── orderController.ts
│   │   │   ├── invoiceController.ts
│   │   │   ├── vendorController.ts
│   │   │   └── dashboardController.ts
│   │   ├── routes/             # API route definitions
│   │   ├── middleware/         # Custom middleware (auth, error handling)
│   │   ├── services/           # Business logic services
│   │   ├── utils/              # Utility functions and helpers
│   │   ├── config/             # Configuration management
│   │   └── index.ts            # Application entry point
│   ├── prisma/
│   │   └── schema.prisma       # Database schema
│   ├── scripts/                # Database seeding and utilities
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/         # Reusable UI components
    │   │   ├── auth/          # Authentication components
    │   │   ├── common/        # Shared components
    │   │   ├── dashboard/     # Dashboard-specific components
    │   │   ├── layout/        # Layout components
    │   │   ├── navigation/    # Navigation components
    │   │   └── visuals/       # Visual effects (Galaxy background)
    │   ├── pages/             # Route components
    │   ├── services/          # API integration layer
    │   ├── contexts/          # React contexts
    │   ├── hooks/             # Custom React hooks
    │   ├── utils/             # Utility functions
    │   └── App.jsx            # Application root
    └── package.json
```

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - Vendor registration
- `POST /api/auth/refresh` - Token refresh
- `POST /api/auth/logout` - User logout

### Orders
- `GET /api/orders` - List orders (filtered by role)
- `POST /api/orders` - Create order (Admin only) + auto-generate invoice
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id/vendor-confirm` - Vendor confirms order
- `PUT /api/orders/:id/vendor-complete` - Vendor marks complete
- `PUT /api/orders/:id/status` - Update order status (Admin)

### Invoices
- `GET /api/invoices` - List invoices (filtered by role)
- `POST /api/invoices` - Create invoice
- `GET /api/invoices/:id` - Get invoice details
- `PUT /api/invoices/:id/status` - Update invoice status

### Vendors
- `GET /api/vendors` - List vendors
- `POST /api/vendors` - Create vendor
- `GET /api/vendors/:id` - Get vendor details
- `PUT /api/vendors/:id` - Update vendor

### Dashboard
- `GET /api/dashboard` - Get dashboard metrics

### Attachments & Documents
- `POST /api/attachments/upload` - Upload documents (multipart/form-data)
- `GET /api/attachments/:id` - Download attachment
- `DELETE /api/attachments/:id` - Remove attachment
- `GET /api/attachments/invoice/:invoiceId` - Get invoice attachments

### PDF Generation
- `GET /api/invoices/:id/pdf` - Generate invoice PDF
- `GET /api/orders/:id/pdf` - Generate order PDF
- `POST /api/reports/generate` - Generate custom reports
- `GET /api/reports/:id/download` - Download generated report

## 📄 PDF Generation & Document Management

### Automated PDF Generation Pipeline

#### Invoice PDF Generation
```typescript
// Invoice PDF Structure:
┌────────────────────────────────────────┐
│            ENTERPRISE INVOICE            │
├────────────────────────────────────────┤
│ Invoice #: INV-PO-XXXX-XXXX             │
│ Date: 2025-11-15                       │
│ Due Date: 2025-12-15                   │
├────────────────────────────────────────┤
│ VENDOR INFORMATION:                    │
│ Name: Vendor Company Ltd               │
│ Address: 123 Business St               │
│ Tax ID: VAT123456789                   │
├────────────────────────────────────────┤
│ ORDER DETAILS:                         │
│ Order: PO-XXXX-XXXX                    │
│ Description: Service delivery          │
│ Amount: $50,000.00 USD                 │
│ Status: SUBMITTED                      │
├────────────────────────────────────────┤
│ PAYMENT TERMS & CONDITIONS             │
│ Payment due within 30 days             │
│ Late payment: 2% monthly interest      │
└────────────────────────────────────────┘

// PDF Generation Flow:
Invoice Creation → PDF Auto-Generated → Stored in /uploads/pdfs/
        │                    │                     │
    Triggered           Uses Template         Accessible via
    by Status           + Data Merge          Download Link
```

#### PDF Generation Implementation
```typescript
// PDF Service Architecture:
class PDFService {
  async generateInvoicePDF(invoiceId: string): Promise<Buffer> {
    const invoice = await this.getInvoiceWithDetails(invoiceId);
    
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([612, 792]); // Letter size
    
    // Header Section
    this.addHeader(page, invoice);
    
    // Company Information
    this.addCompanyInfo(page, invoice.vendor);
    
    // Invoice Details
    this.addInvoiceDetails(page, invoice);
    
    // Order Information
    this.addOrderInfo(page, invoice.order);
    
    // Payment Terms
    this.addPaymentTerms(page, invoice);
    
    // Footer with Signature
    this.addFooter(page, invoice);
    
    return await pdfDoc.save();
  }
  
  async generateOrderPDF(orderId: string): Promise<Buffer> {
    // Similar structure for purchase orders
  }
  
  async generateReportPDF(reportType: string, filters: any): Promise<Buffer> {
    // Dynamic report generation based on type
  }
}
```

### Document Attachment System

#### File Upload Pipeline
```typescript
// Upload Flow:
┌─────────────────┐   ┌─────────────────┐   ┌─────────────────┐
│ File Selection  │──►│ Validation      │──►│ Storage         │
│ (Drag & Drop)   │   │ (Size, Type)    │   │ (Secure Upload) │
└─────────────────┘   └─────────────────┘   └─────────────────┘
           │                           │                           │
           ▼                           ▼                           ▼
┌─────────────────┐   ┌─────────────────┐   ┌─────────────────┐
│ Virus Scanning  │──►│ Database Entry  │──►│ Access Control  │
│ (Optional)      │   │ (Metadata)      │   │ (Role-based)    │
└─────────────────┘   └─────────────────┘   └─────────────────┘

// Supported File Types:
Documents: PDF, DOC, DOCX, TXT
Spreadsheets: XLS, XLSX, CSV
Images: PNG, JPG, JPEG, GIF
Archives: ZIP, RAR (with restrictions)

// File Size Limits:
Standard Files: 10MB
Images: 5MB
Archives: 25MB (Admin only)
```

#### Document Security & Access Control
```typescript
// File Access Validation:
const validateFileAccess = async (fileId: string, userId: string, userRole: string) => {
  const attachment = await prisma.attachment.findUnique({
    where: { id: fileId },
    include: {
      invoice: { include: { vendor: true } },
      order: { include: { vendor: true } }
    }
  });
  
  if (!attachment) throw new NotFoundError('File not found');
  
  // Admin can access all files
  if (userRole === 'ADMIN') return true;
  
  // Vendor can only access their own files
  if (userRole === 'VENDOR_USER') {
    const vendorId = await getUserVendorId(userId);
    if (attachment.invoice?.vendorId === vendorId || 
        attachment.order?.vendorId === vendorId) {
      return true;
    }
  }
  
  throw new ForbiddenError('Access denied to this file');
};
```

## ✅ Enterprise Confirmation & Notification System

### Multi-Channel Confirmation Pipeline

#### Confirmation Types & Triggers
```typescript
// Confirmation Event Types:
const CONFIRMATION_TYPES = {
  ORDER_CREATED: {
    recipients: ['vendor', 'admin'],
    channels: ['email', 'in-app'],
    template: 'order-created',
    urgency: 'normal'
  },
  ORDER_CONFIRMED: {
    recipients: ['admin', 'order-creator'],
    channels: ['email', 'in-app'],
    template: 'order-confirmed',
    urgency: 'normal'
  },
  ORDER_COMPLETED: {
    recipients: ['admin', 'order-creator'],
    channels: ['email', 'in-app'],
    template: 'order-completed',
    urgency: 'high'
  },
  INVOICE_SUBMITTED: {
    recipients: ['admin', 'finance-team'],
    channels: ['email', 'in-app'],
    template: 'invoice-submitted',
    urgency: 'normal'
  },
  PAYMENT_PROCESSED: {
    recipients: ['vendor', 'admin'],
    channels: ['email', 'in-app', 'sms'],
    template: 'payment-processed',
    urgency: 'high'
  },
  PAYMENT_CONFIRMED: {
    recipients: ['admin', 'finance-team'],
    channels: ['email', 'in-app'],
    template: 'payment-confirmed',
    urgency: 'normal'
  }
};
```

#### Real-Time In-App Notifications
```typescript
// Notification Service:
class NotificationService {
  static async createNotification({
    userId,
    type,
    title,
    message,
    entityType,
    entityId,
    actionUrl = null,
    priority = 'normal',
    expiresAt = null
  }) {
    const notification = await prisma.notification.create({
      data: {
        userId,
        type,
        title,
        message,
        entityType,
        entityId,
        actionUrl,
        priority,
        isRead: false,
        expiresAt,
        createdAt: new Date()
      }
    });
    
    // Send real-time notification via WebSocket
    await this.sendRealtimeNotification(userId, notification);
    
    return notification;
  }
  
  static async sendOrderConfirmation(order) {
    // Notify vendor
    await this.createNotification({
      userId: order.vendor.users[0].id,
      type: 'ORDER_CREATED',
      title: 'New Order Received',
      message: `Order ${order.referenceCode} requires your confirmation`,
      entityType: 'Order',
      entityId: order.id,
      actionUrl: `/orders/${order.id}`,
      priority: 'high'
    });
    
    // Notify admin
    const admins = await this.getAdminUsers();
    for (const admin of admins) {
      await this.createNotification({
        userId: admin.id,
        type: 'ORDER_CREATED',
        title: 'Order Created',
        message: `Order ${order.referenceCode} created for ${order.vendor.name}`,
        entityType: 'Order',
        entityId: order.id,
        actionUrl: `/admin/orders/${order.id}`,
        priority: 'normal'
      });
    }
  }
}
```

### Email Confirmation System

#### Email Template Engine
```typescript
// Email Template System:
class EmailTemplateService {
  static templates = {
    'order-created': {
      subject: 'New Order: {{orderReference}}',
      template: `
        <h2>New Order Received</h2>
        <p>Dear {{vendorName}},</p>
        <p>You have received a new order that requires confirmation:</p>
        <div class="order-details">
          <h3>Order Details</h3>
          <p><strong>Order Number:</strong> {{orderReference}}</p>
          <p><strong>Description:</strong> {{orderDescription}}</p>
          <p><strong>Amount:</strong> {{orderAmount}} {{orderCurrency}}</p>
          <p><strong>Due Date:</strong> {{orderDueDate}}</p>
        </div>
        <a href="{{confirmationUrl}}" class="btn-primary">Confirm Order</a>
        <p>Please log in to your vendor portal to review and confirm this order.</p>
      `
    },
    'payment-processed': {
      subject: 'Payment Processed: {{invoiceNumber}}',
      template: `
        <h2>Payment Confirmation</h2>
        <p>Dear {{vendorName}},</p>
        <p>Payment has been processed for invoice {{invoiceNumber}}:</p>
        <div class="payment-details">
          <h3>Payment Details</h3>
          <p><strong>Invoice:</strong> {{invoiceNumber}}</p>
          <p><strong>Amount:</strong> {{paymentAmount}} {{paymentCurrency}}</p>
          <p><strong>Date Processed:</strong> {{paymentDate}}</p>
          <p><strong>Reference:</strong> {{paymentReference}}</p>
        </div>
        <a href="{{confirmationUrl}}" class="btn-primary">Confirm Receipt</a>
      `
    }
  };
  
  static async renderTemplate(templateName: string, data: any): Promise<string> {
    let template = this.templates[templateName]?.template || '';
    
    // Replace template variables
    Object.keys(data).forEach(key => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      template = template.replace(regex, data[key] || '');
    });
    
    return template;
  }
}
```

#### Email Delivery Service
```typescript
// Email Service with Queue Support:
class EmailService {
  static async sendConfirmationEmail({
    to,
    templateName,
    data,
    priority = 'normal'
  }) {
    const template = EmailTemplateService.templates[templateName];
    if (!template) throw new Error(`Template ${templateName} not found`);
    
    const subject = await this.renderSubject(template.subject, data);
    const body = await EmailTemplateService.renderTemplate(templateName, data);
    
    const emailJob = {
      to,
      subject,
      html: body,
      priority,
      attempts: 3,
      backoff: { type: 'exponential', delay: 2000 }
    };
    
    // Add to email queue for reliable delivery
    await this.addToEmailQueue(emailJob);
    
    // Log email activity
    await ActivityLogger.log({
      action: 'EMAIL_SENT',
      entityType: 'Email',
      metadata: {
        to,
        templateName,
        subject,
        priority
      }
    });
  }
  
  static async addToEmailQueue(emailJob) {
    // Add to Bull queue or similar for reliable delivery
    await emailQueue.add('send-email', emailJob, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 2000 },
      removeOnComplete: 100,
      removeOnFail: 50
    });
  }
}
```

### Status-Based Confirmation Workflows

#### Order Confirmation Workflow
```typescript
// Order Status Confirmation Chain:
class OrderConfirmationWorkflow {
  static async handleOrderCreated(order) {
    // 1. Send confirmation to vendor
    await NotificationService.sendOrderConfirmation(order);
    await EmailService.sendConfirmationEmail({
      to: order.vendor.email,
      templateName: 'order-created',
      data: {
        vendorName: order.vendor.name,
        orderReference: order.referenceCode,
        orderDescription: order.description,
        orderAmount: order.amount,
        orderCurrency: order.currency,
        orderDueDate: order.dueDate?.toLocaleDateString(),
        confirmationUrl: `${config.frontendUrl}/orders/${order.id}/confirm`
      }
    });
    
    // 2. Set reminder for unconfirmed orders
    await this.scheduleConfirmationReminder(order.id, 24); // 24 hours
  }
  
  static async handleOrderConfirmed(order, confirmedBy) {
    // 1. Update status and timestamps
    await prisma.order.update({
      where: { id: order.id },
      data: {
        status: 'IN_PROGRESS',
        vendorConfirmedAt: new Date()
      }
    });
    
    // 2. Notify admin and order creator
    await NotificationService.sendOrderConfirmedNotification(order, confirmedBy);
    
    // 3. Cancel reminder
    await this.cancelConfirmationReminder(order.id);
    
    // 4. Log activity
    await ActivityLogger.logOrderConfirmed(order, confirmedBy.id);
  }
  
  static async scheduleConfirmationReminder(orderId, hoursDelay) {
    const reminderJob = {
      orderId,
      type: 'ORDER_CONFIRMATION_REMINDER',
      scheduledAt: new Date(Date.now() + (hoursDelay * 60 * 60 * 1000))
    };
    
    await reminderQueue.add('send-reminder', reminderJob, {
      delay: hoursDelay * 60 * 60 * 1000,
      jobId: `order-reminder-${orderId}`
    });
  }
}
```

#### Payment Confirmation Workflow
```typescript
// Payment Confirmation Chain:
class PaymentConfirmationWorkflow {
  static async handlePaymentProcessed(invoice, paymentDetails) {
    // 1. Update invoice status
    await prisma.invoice.update({
      where: { id: invoice.id },
      data: {
        status: 'PAID',
        paidAt: new Date(),
        paymentReference: paymentDetails.reference
      }
    });
    
    // 2. Send payment confirmation to vendor
    await EmailService.sendConfirmationEmail({
      to: invoice.vendor.email,
      templateName: 'payment-processed',
      data: {
        vendorName: invoice.vendor.name,
        invoiceNumber: invoice.invoiceNumber,
        paymentAmount: paymentDetails.amount,
        paymentCurrency: paymentDetails.currency,
        paymentDate: new Date().toLocaleDateString(),
        paymentReference: paymentDetails.reference,
        confirmationUrl: `${config.frontendUrl}/invoices/${invoice.id}/confirm-payment`
      },
      priority: 'high'
    });
    
    // 3. Create notification for vendor to confirm receipt
    await NotificationService.createPaymentConfirmationRequest(invoice);
    
    // 4. Schedule follow-up if not confirmed
    await this.schedulePaymentConfirmationFollowUp(invoice.id, 48); // 48 hours
  }
  
  static async handlePaymentConfirmedByVendor(invoice, confirmedBy) {
    // 1. Update confirmation timestamp
    await prisma.invoice.update({
      where: { id: invoice.id },
      data: {
        vendorPaymentConfirmedAt: new Date()
      }
    });
    
    // 2. Complete the workflow
    await this.completePaymentWorkflow(invoice);
    
    // 3. Cancel follow-up
    await this.cancelPaymentFollowUp(invoice.id);
    
    // 4. Log completion
    await ActivityLogger.logPaymentWorkflowCompleted(invoice, confirmedBy.id);
  }
}
```

## 🎨 UI/UX Featuresng & Monitoring System

### Multi-Tier Logging Architecture

#### 1. Application Logging Levels
```typescript
// Winston Logger Configuration:
const logLevels = {
  error: 0,    // System errors, exceptions
  warn: 1,     // Warning conditions
  info: 2,     // General information
  http: 3,     // HTTP requests
  debug: 4,    // Debug information
  verbose: 5   // Detailed information
};

// Log Destinations:
├── Console Output (Development)
├── File System (Production)
│   ├── logs/error.log (Errors only)
│   ├── logs/combined.log (All levels)
│   └── logs/http.log (HTTP requests)
├── Database (Activity logs)
└── External Services (Future: ELK Stack)
```

#### 2. Activity Logging Pipeline
```sql
-- Activity Log Schema:
CREATE TABLE activity_logs (
  id VARCHAR(191) PRIMARY KEY,
  action VARCHAR(100) NOT NULL,           -- What happened
  entity_type VARCHAR(50) NOT NULL,       -- What was affected
  entity_id VARCHAR(191),                 -- Specific record
  performed_by VARCHAR(191) NOT NULL,     -- Who did it
  old_value JSON,                         -- Before state
  new_value JSON,                         -- After state
  ip_address VARCHAR(45),                 -- Request origin
  user_agent TEXT,                        -- Client info
  session_id VARCHAR(191),                -- Session tracking
  performed_at TIMESTAMP DEFAULT NOW(),   -- When it happened
  metadata JSON,                          -- Additional context
  
  FOREIGN KEY (performed_by) REFERENCES users(id),
  INDEX idx_action (action),
  INDEX idx_entity (entity_type, entity_id),
  INDEX idx_performed_by (performed_by),
  INDEX idx_performed_at (performed_at)
);
```

#### 3. Real-Time Activity Tracking
```typescript
// Activity Logger Service:
class ActivityLogger {
  static async log({
    action,
    entityType,
    entityId = null,
    performedBy,
    oldValue = null,
    newValue = null,
    ipAddress,
    userAgent,
    sessionId,
    metadata = {}
  }) {
    await prisma.activityLog.create({
      data: {
        action,
        entityType,
        entityId,
        performedBy,
        oldValue: oldValue ? JSON.stringify(oldValue) : null,
        newValue: newValue ? JSON.stringify(newValue) : null,
        ipAddress,
        userAgent,
        sessionId,
        metadata,
        performedAt: new Date()
      }
    });
  }
  
  // Convenience methods for common actions:
  static async logOrderCreated(order, userId, req) {
    await this.log({
      action: 'ORDER_CREATED',
      entityType: 'Order',
      entityId: order.id,
      performedBy: userId,
      newValue: order,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      sessionId: req.sessionID,
      metadata: { orderAmount: order.amount, vendorId: order.vendorId }
    });
  }
  
  static async logStatusChange(entityType, entityId, oldStatus, newStatus, userId, req) {
    await this.log({
      action: `${entityType.toUpperCase()}_STATUS_CHANGED`,
      entityType,
      entityId,
      performedBy: userId,
      oldValue: { status: oldStatus },
      newValue: { status: newStatus },
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      sessionId: req.sessionID,
      metadata: { fromStatus: oldStatus, toStatus: newStatus }
    });
  }
}
```

### Security Event Monitoring

#### Authentication & Security Logging
```typescript
// Security Event Types:
const SECURITY_EVENTS = {
  // Authentication
  LOGIN_SUCCESS: 'User successful login',
  LOGIN_FAILED: 'Failed login attempt',
  LOGOUT: 'User logout',
  TOKEN_REFRESH: 'Access token refreshed',
  TOKEN_EXPIRED: 'Access token expired',
  
  // Authorization
  ACCESS_DENIED: 'Access denied to resource',
  PERMISSION_DENIED: 'Insufficient permissions',
  ROLE_ESCALATION_ATTEMPT: 'Unauthorized role access',
  
  // Security Threats
  RATE_LIMIT_EXCEEDED: 'Rate limit exceeded',
  SUSPICIOUS_ACTIVITY: 'Suspicious user behavior',
  BRUTE_FORCE_ATTEMPT: 'Multiple failed login attempts',
  
  // Data Access
  SENSITIVE_DATA_ACCESS: 'Access to sensitive information',
  BULK_DATA_EXPORT: 'Large data export operation',
  UNAUTHORIZED_FILE_ACCESS: 'Unauthorized file download'
};

// Security Logger with Alert System:
class SecurityLogger {
  static async logSecurityEvent(event, userId, details = {}, req) {
    const logEntry = {
      action: event,
      entityType: 'SECURITY',
      performedBy: userId,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      metadata: {
        ...details,
        timestamp: new Date().toISOString(),
        severity: this.getEventSeverity(event),
        location: this.getLocationFromIP(req.ip)
      }
    };
    
    await ActivityLogger.log(logEntry);
    
    // Check if alert is needed
    await this.checkForAlerts(event, userId, details);
  }
  
  static async checkForAlerts(event, userId, details) {
    // Failed login attempts
    if (event === SECURITY_EVENTS.LOGIN_FAILED) {
      const recentFailures = await this.countRecentFailures(userId);
      if (recentFailures >= 5) {
        await this.triggerSecurityAlert('BRUTE_FORCE_DETECTED', userId);
      }
    }
    
    // Suspicious activity patterns
    if (event === SECURITY_EVENTS.PERMISSION_DENIED) {
      await this.analyzeAccessPatterns(userId);
    }
  }
}
```

### Performance & Error Monitoring

#### HTTP Request Logging
```typescript
// Morgan Custom Format:
const morganFormat = '[:date[iso]] :remote-addr ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" :response-time ms';

// Enhanced Request Logging:
const enhancedLogger = morgan((tokens, req, res) => {
  const logData = {
    timestamp: tokens.date(req, res, 'iso'),
    method: tokens.method(req, res),
    url: tokens.url(req, res),
    status: parseInt(tokens.status(req, res)),
    responseTime: parseFloat(tokens['response-time'](req, res)),
    contentLength: tokens.res(req, res, 'content-length'),
    userAgent: tokens['user-agent'](req, res),
    ip: tokens['remote-addr'](req, res),
    userId: req.user?.userId || 'anonymous',
    sessionId: req.sessionID
  };
  
  // Log slow requests
  if (logData.responseTime > 1000) {
    logger.warn('Slow request detected', logData);
  }
  
  // Log error responses
  if (logData.status >= 400) {
    logger.error('HTTP error response', logData);
  }
  
  return JSON.stringify(logData);
});
```

#### Database Query Monitoring
```typescript
// Prisma Query Logging:
const prisma = new PrismaClient({
  log: [
    {
      emit: 'event',
      level: 'query',
    },
    {
      emit: 'event',
      level: 'error',
    },
    {
      emit: 'event',
      level: 'info',
    },
    {
      emit: 'event',
      level: 'warn',
    },
  ],
});

// Query Performance Monitoring:
prisma.$on('query', (e) => {
  if (e.duration > 1000) { // Slow queries > 1s
    logger.warn('Slow database query', {
      query: e.query,
      duration: e.duration,
      params: e.params,
      timestamp: e.timestamp
    });
  }
});

prisma.$on('error', (e) => {
  logger.error('Database error', {
    message: e.message,
    timestamp: e.timestamp
  });
});
```

### Log Analysis & Reporting

#### Activity Report Generation
```typescript
// Activity Report Service:
class ActivityReportService {
  static async generateUserActivityReport(userId: string, startDate: Date, endDate: Date) {
    const activities = await prisma.activityLog.findMany({
      where: {
        performedBy: userId,
        performedAt: {
          gte: startDate,
          lte: endDate
        }
      },
      orderBy: { performedAt: 'desc' },
      include: {
        performer: {
          select: { name: true, email: true, role: true }
        }
      }
    });
    
    return {
      summary: {
        totalActivities: activities.length,
        uniqueActions: [...new Set(activities.map(a => a.action))].length,
        dateRange: { start: startDate, end: endDate },
        mostCommonAction: this.getMostCommonAction(activities)
      },
      activities: activities.map(a => ({
        timestamp: a.performedAt,
        action: a.action,
        entityType: a.entityType,
        details: a.metadata
      }))
    };
  }
  
  static async generateSecurityReport(startDate: Date, endDate: Date) {
    const securityEvents = await prisma.activityLog.findMany({
      where: {
        entityType: 'SECURITY',
        performedAt: {
          gte: startDate,
          lte: endDate
        }
      },
      orderBy: { performedAt: 'desc' }
    });
    
    return {
      summary: {
        totalSecurityEvents: securityEvents.length,
        failedLogins: securityEvents.filter(e => e.action.includes('LOGIN_FAILED')).length,
        suspiciousActivities: securityEvents.filter(e => e.action.includes('SUSPICIOUS')).length,
        topThreats: this.analyzeSecurityThreats(securityEvents)
      },
      events: securityEvents
    };
  }
}
```

### Visual Design
- **Glass Morphism**: Modern glassmorphic UI elements
- **Galaxy Background**: Animated Three.js space scene
- **Responsive Design**: Mobile-first approach
- **Dark Theme**: Professional dark color scheme
- **Smooth Animations**: Framer Motion page transitions

### User Experience
- **Lazy Loading**: Components load on-demand
- **SlideOver Panels**: Smooth drawer interactions
- **Status Badges**: Clear visual status indicators
- **Real-time Updates**: Live data synchronization
- **Form Validation**: Comprehensive client-side validation

## 🔒 Enterprise Security Architecture

### Multi-Layer Authentication System

#### 1. Password Security
```typescript
// Password Requirements:
- Minimum 8 characters
- bcrypt hashing with 12 rounds
- Salt generation per password
- No plain text storage

// Implementation:
const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
};

const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  return await bcrypt.compare(password, hash);
};
```

#### 2. JWT Token Strategy
```typescript
// Dual Token System:
Access Token:
├── Lifetime: 24 hours
├── Storage: Memory only (never localStorage)
├── Purpose: API request authorization
├── Contains: userId, role, vendorId, permissions
└── Algorithm: HS256 with rotating secret

Refresh Token:
├── Lifetime: 7 days
├── Storage: Database (hashed)
├── Purpose: Generate new access tokens
├── Contains: userId, tokenId, expiration
└── Rotation: New token on each refresh
```

#### 3. Role-Based Authorization (RBAC)
```typescript
// Permission Hierarchies:
ADMIN_PERMISSIONS = [
  'orders:create',
  'orders:read:all',
  'orders:update:all',
  'orders:approve',
  'vendors:create',
  'vendors:read:all',
  'vendors:update:all',
  'invoices:read:all',
  'invoices:approve',
  'invoices:payment',
  'users:manage',
  'dashboard:admin'
];

VENDOR_PERMISSIONS = [
  'orders:read:own',
  'orders:confirm:own',
  'orders:complete:own',
  'invoices:create:own',
  'invoices:read:own',
  'invoices:confirm-payment:own',
  'attachments:upload:own',
  'profile:update:own',
  'dashboard:vendor'
];

// Route Protection:
router.put('/orders/:id/approve', 
  authenticate,
  authorize('orders:approve'),
  ensureResourceAccess,
  OrderController.approve
);
```

#### 4. Resource Access Control
```typescript
// Data Isolation by Role:
const getOrdersForUser = async (user: AuthenticatedUser) => {
  const baseQuery = {
    include: { vendor: true, invoices: true }
  };
  
  if (user.role === 'ADMIN') {
    // Admin sees all orders
    return prisma.order.findMany(baseQuery);
  }
  
  if (user.role === 'VENDOR_USER') {
    // Vendor sees only their orders
    return prisma.order.findMany({
      ...baseQuery,
      where: { vendorId: user.vendorId }
    });
  }
  
  throw new ForbiddenError('Invalid role');
};
```

### Security Middleware Stack

#### 1. Request Security
```typescript
// Helmet Configuration:
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
```

#### 2. CORS Configuration
```typescript
// Dynamic Origin Validation:
const corsOptions = {
  origin: (origin, callback) => {
    const allowedOrigins = config.corsOrigin; // From env
    
    if (!origin) return callback(null, allowedOrigins[0]);
    
    if (allowedOrigins.includes(origin) || 
        (config.nodeEnv === 'development' && origin.includes('localhost'))) {
      return callback(null, origin);
    }
    
    return callback(new Error(`Origin ${origin} not allowed by CORS`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};
```

#### 3. Rate Limiting
```typescript
// Tiered Rate Limiting:
const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  skipSuccessfulRequests: true,
  message: 'Too many login attempts'
});

const apiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // 1000 requests per window
  standardHeaders: true,
  legacyHeaders: false
});

// Apply to specific routes:
app.use('/api/auth/login', authRateLimit);
app.use('/api/', apiRateLimit);
```

#### 4. Input Validation & Sanitization
```typescript
// Zod Schema Validation:
const createOrderSchema = z.object({
  vendorId: z.string().uuid(),
  title: z.string().min(2).max(200),
  description: z.string().max(2000).optional(),
  amount: z.number().positive().max(999999.99),
  currency: z.string().length(3),
  dueDate: z.string().datetime().optional()
});

// Automatic validation middleware:
const validateSchema = (schema) => {
  return (req, res, next) => {
    try {
      req.validatedData = schema.parse(req.body);
      next();
    } catch (error) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: error.errors
      });
    }
  };
};
```

### Security Monitoring & Logging

#### Activity Logging
```typescript
// Security Event Tracking:
const securityEvents = {
  LOGIN_SUCCESS: 'User successful login',
  LOGIN_FAILED: 'Failed login attempt',
  TOKEN_REFRESH: 'Access token refreshed',
  UNAUTHORIZED_ACCESS: 'Unauthorized resource access',
  PERMISSION_DENIED: 'Insufficient permissions',
  PASSWORD_CHANGE: 'Password updated',
  ACCOUNT_LOCKED: 'Account locked due to failed attempts'
};

// Log security events:
const logSecurityEvent = async (event, userId, metadata = {}) => {
  await prisma.activityLog.create({
    data: {
      action: event,
      performedBy: userId,
      entityType: 'SECURITY',
      metadata: {
        ...metadata,
        timestamp: new Date(),
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      }
    }
  });
};
```

#### Error Handling Security
```typescript
// Secure error responses (no sensitive data leakage):
const errorHandler = (error, req, res, next) => {
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  // Log full error details server-side
  logger.error({
    error: error.stack,
    request: {
      method: req.method,
      url: req.url,
      headers: req.headers,
      body: req.body
    }
  });
  
  // Send sanitized error to client
  const response = {
    status: 'error',
    message: error.isOperational ? error.message : 'Internal server error'
  };
  
  // Only include stack trace in development
  if (isDevelopment && !error.isOperational) {
    response.stack = error.stack;
  }
  
  res.status(error.statusCode || 500).json(response);
};
```

### Frontend Security Measures

#### Token Management
```javascript
// Secure token storage and handling:
class AuthService {
  private accessToken: string | null = null;
  
  // Store access token in memory only
  setAccessToken(token: string) {
    this.accessToken = token;
  }
  
  // Automatic token refresh
  async refreshTokenIfNeeded() {
    if (this.isTokenExpiringSoon()) {
      await this.refreshAccessToken();
    }
  }
  
  // Clear tokens on logout
  logout() {
    this.accessToken = null;
    // Refresh token cleared server-side
  }
}
```

#### Request Interceptors
```javascript
// Axios interceptors for automatic auth:
axios.interceptors.request.use((config) => {
  const token = authService.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      try {
        await authService.refreshAccessToken();
        return axios.request(error.config);
      } catch (refreshError) {
        authService.logout();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);
```

## 🔄 Extended Pipeline Features

### Automated Workflow Orchestration

#### Smart Status Transitions
```typescript
// State Machine for Order Pipeline:
class OrderStateMachine {
  static transitions = {
    'NEW': ['AWAITING_VENDOR', 'CANCELLED'],
    'AWAITING_VENDOR': ['IN_PROGRESS', 'CANCELLED'],
    'IN_PROGRESS': ['AWAITING_APPROVAL', 'CANCELLED', 'ON_HOLD'],
    'AWAITING_APPROVAL': ['COMPLETED', 'IN_PROGRESS', 'REJECTED'],
    'COMPLETED': ['ARCHIVED'],
    'ON_HOLD': ['IN_PROGRESS', 'CANCELLED'],
    'REJECTED': ['IN_PROGRESS', 'CANCELLED'],
    'CANCELLED': [], // Terminal state
    'ARCHIVED': []   // Terminal state
  };
  
  static canTransition(fromStatus: string, toStatus: string): boolean {
    return this.transitions[fromStatus]?.includes(toStatus) || false;
  }
  
  static async validateTransition(orderId: string, newStatus: string, userId: string) {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new NotFoundError('Order not found');
    
    if (!this.canTransition(order.status, newStatus)) {
      throw new ValidationError(
        `Cannot transition from ${order.status} to ${newStatus}`
      );
    }
    
    // Role-based transition validation
    await this.validateRolePermission(order, newStatus, userId);
    
    return true;
  }
}
```

#### Conditional Workflow Logic
```typescript
// Advanced Pipeline Rules:
class WorkflowRules {
  static async evaluateOrderRules(order) {
    const rules = [];
    
    // High-value order approval rules
    if (order.amount > 100000) {
      rules.push({
        type: 'MULTI_APPROVAL_REQUIRED',
        description: 'Orders over $100K require dual approval',
        approvers: ['senior-admin', 'finance-director']
      });
    }
    
    // Vendor performance rules
    const vendorHistory = await this.getVendorPerformance(order.vendorId);
    if (vendorHistory.onTimeDelivery < 0.8) {
      rules.push({
        type: 'ENHANCED_MONITORING',
        description: 'Vendor has poor on-time delivery record',
        actions: ['weekly-checkins', 'milestone-tracking']
      });
    }
    
    // Industry-specific compliance
    if (order.vendor.industry === 'FINANCIAL_SERVICES') {
      rules.push({
        type: 'COMPLIANCE_REVIEW',
        description: 'Financial services require compliance check',
        reviewers: ['compliance-team']
      });
    }
    
    return rules;
  }
  
  static async applyWorkflowRules(order, rules) {
    for (const rule of rules) {
      switch (rule.type) {
        case 'MULTI_APPROVAL_REQUIRED':
          await this.createApprovalChain(order.id, rule.approvers);
          break;
        case 'ENHANCED_MONITORING':
          await this.enableEnhancedTracking(order.id, rule.actions);
          break;
        case 'COMPLIANCE_REVIEW':
          await this.scheduleComplianceReview(order.id, rule.reviewers);
          break;
      }
    }
  }
}
```

### Parallel Processing Pipelines

#### Concurrent Workflow Execution
```typescript
// Parallel Pipeline Processor:
class ParallelPipelineProcessor {
  static async processOrderCreation(orderData) {
    const order = await prisma.order.create({ data: orderData });
    
    // Execute multiple workflows concurrently
    const pipelinePromises = [
      this.generateInvoice(order),
      this.sendNotifications(order),
      this.updateAnalytics(order),
      this.checkCompliance(order),
      this.scheduleReminders(order),
      this.updateVendorMetrics(order)
    ];
    
    const results = await Promise.allSettled(pipelinePromises);
    
    // Handle any failed pipelines
    const failedPipelines = results
      .map((result, index) => ({ result, index }))
      .filter(({ result }) => result.status === 'rejected');
    
    if (failedPipelines.length > 0) {
      await this.handlePipelineFailures(order.id, failedPipelines);
    }
    
    return {
      order,
      pipelineResults: results,
      failedPipelines: failedPipelines.length
    };
  }
  
  static async retryFailedPipeline(orderId: string, pipelineName: string) {
    const retryStrategies = {
      generateInvoice: { maxRetries: 3, delay: 1000 },
      sendNotifications: { maxRetries: 5, delay: 2000 },
      updateAnalytics: { maxRetries: 2, delay: 5000 }
    };
    
    const strategy = retryStrategies[pipelineName];
    if (!strategy) return;
    
    for (let attempt = 1; attempt <= strategy.maxRetries; attempt++) {
      try {
        await this[pipelineName](orderId);
        return { success: true, attempt };
      } catch (error) {
        if (attempt === strategy.maxRetries) {
          throw new Error(`Pipeline ${pipelineName} failed after ${attempt} attempts`);
        }
        await new Promise(resolve => setTimeout(resolve, strategy.delay * attempt));
      }
    }
  }
}
```

### Advanced Analytics Pipeline

#### Real-Time Metrics Processing
```typescript
// Analytics Pipeline Service:
class AnalyticsPipeline {
  static async processOrderMetrics(order) {
    const metrics = {
      // Order metrics
      orderValue: order.amount,
      orderCount: 1,
      vendorId: order.vendorId,
      industry: order.vendor.industry,
      region: order.vendor.country,
      
      // Time metrics
      creationTime: order.createdAt,
      expectedDuration: this.calculateExpectedDuration(order),
      
      // Performance indicators
      riskScore: await this.calculateRiskScore(order),
      priorityLevel: this.calculatePriority(order)
    };
    
    // Update real-time dashboards
    await Promise.all([
      this.updateVendorMetrics(order.vendorId, metrics),
      this.updateIndustryMetrics(order.vendor.industry, metrics),
      this.updateRegionalMetrics(order.vendor.country, metrics),
      this.updateGlobalMetrics(metrics)
    ]);
    
    // Trigger alerts if needed
    await this.checkMetricThresholds(metrics);
  }
  
  static async calculateRiskScore(order) {
    const factors = {
      vendorReliability: await this.getVendorReliabilityScore(order.vendorId),
      orderComplexity: this.assessOrderComplexity(order),
      marketConditions: await this.getMarketRiskFactors(order.vendor.industry),
      financialStability: await this.getVendorFinancialHealth(order.vendorId)
    };
    
    // Weighted risk calculation
    const weights = { vendorReliability: 0.4, orderComplexity: 0.2, marketConditions: 0.2, financialStability: 0.2 };
    const riskScore = Object.keys(factors).reduce((score, factor) => {
      return score + (factors[factor] * weights[factor]);
    }, 0);
    
    return Math.max(0, Math.min(100, riskScore));
  }
}
```

### Integration Pipeline

#### External System Integrations
```typescript
// External Integration Service:
class IntegrationPipeline {
  static integrations = {
    ERP_SYSTEM: {
      name: 'Enterprise Resource Planning',
      endpoints: {
        createPO: '/api/purchase-orders',
        updateStatus: '/api/purchase-orders/{id}/status',
        syncVendor: '/api/vendors'
      },
      auth: 'api-key',
      enabled: true
    },
    PAYMENT_GATEWAY: {
      name: 'Payment Processing',
      endpoints: {
        processPayment: '/api/payments',
        getStatus: '/api/payments/{id}/status',
        refund: '/api/payments/{id}/refund'
      },
      auth: 'oauth2',
      enabled: true
    },
    CRM_SYSTEM: {
      name: 'Customer Relationship Management',
      endpoints: {
        syncContact: '/api/contacts',
        createActivity: '/api/activities',
        updateAccount: '/api/accounts/{id}'
      },
      auth: 'bearer-token',
      enabled: false
    }
  };
  
  static async syncOrderWithERP(order) {
    if (!this.integrations.ERP_SYSTEM.enabled) return;
    
    try {
      const erpData = {
        purchaseOrderNumber: order.referenceCode,
        vendorCode: order.vendor.code,
        amount: order.amount,
        currency: order.currency,
        description: order.description,
        dueDate: order.dueDate,
        status: this.mapStatusToERP(order.status)
      };
      
      const response = await this.callERPAPI('createPO', erpData);
      
      // Store ERP reference
      await prisma.order.update({
        where: { id: order.id },
        data: {
          metadata: {
            ...order.metadata,
            erpReference: response.purchaseOrderId,
            erpSyncedAt: new Date().toISOString()
          }
        }
      });
      
      return { success: true, erpReference: response.purchaseOrderId };
    } catch (error) {
      logger.error('ERP sync failed', { orderId: order.id, error: error.message });
      return { success: false, error: error.message };
    }
  }
  
  static async processPaymentViaGateway(invoice) {
    if (!this.integrations.PAYMENT_GATEWAY.enabled) return;
    
    const paymentData = {
      amount: invoice.amount,
      currency: invoice.currency,
      vendorAccount: invoice.vendor.paymentDetails,
      reference: invoice.invoiceNumber,
      description: `Payment for ${invoice.invoiceNumber}`
    };
    
    try {
      const response = await this.callPaymentAPI('processPayment', paymentData);
      
      // Update invoice with payment details
      await prisma.invoice.update({
        where: { id: invoice.id },
        data: {
          status: 'PROCESSING',
          paymentGatewayReference: response.paymentId,
          metadata: {
            ...invoice.metadata,
            paymentGatewayResponse: response,
            paymentInitiatedAt: new Date().toISOString()
          }
        }
      });
      
      // Schedule payment status check
      await this.schedulePaymentStatusCheck(invoice.id, response.paymentId);
      
      return { success: true, paymentId: response.paymentId };
    } catch (error) {
      logger.error('Payment processing failed', { invoiceId: invoice.id, error: error.message });
      throw new PaymentError('Payment processing failed', error);
    }
  }
}
```

## 📊 Database Models

### Core Models
```sql
User {
  id, email, passwordHash, name, role, status, vendorId
  createdAt, updatedAt, lastLogin
}

Vendor {
  id, name, legalName, industry, country, status
  email, phone, taxId, createdAt, updatedAt
}

Order {
  id, referenceCode, vendorId, title, description
  amount, currency, dueDate, status, createdBy
  vendorConfirmedAt, vendorCompletedAt, createdAt, updatedAt
}

Invoice {
  id, invoiceNumber, orderId, vendorId, amount, currency
  status, submittedAt, approvedAt, paidAt, vendorPaymentConfirmedAt
  rejectedReason, createdAt, updatedAt
}
```

## 🛠️ Development

### Available Scripts

#### Backend
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run db:migrate   # Run database migrations
npm run db:push      # Push schema changes
npm run seed:admin   # Create admin user
npm run test         # Run tests
npm run lint         # Lint code
```

#### Frontend
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Lint code
```

### Environment Variables

#### Backend Required
- `DATABASE_URL` - MySQL connection string
- `JWT_SECRET` - Secret key for JWT tokens

#### Backend Optional
- `NODE_ENV` - Environment (development/production)
- `PORT` - Server port (default: 8000)
- `CORS_ORIGIN` - Allowed origins (comma-separated)
- `REDIS_URL` - Redis connection string
- `RABBITMQ_URL` - RabbitMQ connection string

## 📈 Performance & Scalability

### Frontend Optimizations
- **Code Splitting**: Lazy-loaded route components
- **Bundle Optimization**: Vite's efficient bundling
- **Asset Optimization**: Optimized images and icons
- **Caching Strategy**: Efficient API response caching

### Backend Optimizations
- **Database Indexing**: Optimized Prisma queries
- **Compression**: Gzip compression enabled
- **Rate Limiting**: Prevents API abuse
- **Connection Pooling**: Efficient database connections

## 🚀 Deployment

### Production Checklist
- [ ] Set secure `JWT_SECRET`
- [ ] Configure production database
- [ ] Set up SSL certificates
- [ ] Configure environment variables
- [ ] Set up process manager (PM2)
- [ ] Configure reverse proxy (Nginx)
- [ ] Set up monitoring and logging
- [ ] Configure backup strategy

### Docker Support (Future)
```dockerfile
# Backend Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 8000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support & Troubleshooting

### Common Issues

#### Database Connection
```bash
# If you get connection errors:
# 1. Make sure MySQL is running
# 2. Check DATABASE_URL in .env
# 3. Verify database exists

# Create database manually if needed:
mysql -u root -p
CREATE DATABASE vendor_portal;
```

#### CORS Issues
```javascript
// Update CORS_ORIGIN in backend .env
CORS_ORIGIN=http://localhost:5173,http://localhost:3000
```

#### Port Conflicts
```bash
# Change ports in package.json or .env if needed
# Backend: PORT=8001
# Frontend: Update vite config
```

### Development Tips
- Use `npx prisma studio` to browse database
- Check `backend/logs/` for detailed error logs
- Use browser DevTools for frontend debugging
- Monitor Network tab for API call issues

## 🔮 Future Enhancements

- [ ] Multi-tenant architecture
- [ ] Advanced reporting and analytics
- [ ] Mobile application
- [ ] Real-time notifications
- [ ] Document versioning
- [ ] Advanced workflow automation
- [ ] Integration with external payment systems
- [ ] Multi-language support
- [ ] Advanced audit logging
- [ ] API rate limiting per user

---

**Built with ❤️ for enterprise vendor management**

For more information, visit our [documentation](./TECHNICAL_ROADMAP.md) or contact the development team.