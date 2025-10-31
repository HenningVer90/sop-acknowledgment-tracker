# SOP Acknowledgment Tracker - TODO

## Core Features

- [ ] Admin dashboard for SOP management (upload, view, edit, delete)
- [ ] SOP upload functionality with department assignment
- [ ] User management system (admin adds users to departments)
- [ ] Push notification system for new SOP releases
- [ ] SOP acknowledgment page with timestamp and device capture
- [ ] Acknowledgment history and audit trail
- [ ] Department-based SOP filtering
- [ ] User profile and device management

## Database Schema

- [x] Users table with role and department fields
- [x] SOPs table with metadata (title, content, department, upload date)
- [x] Departments table
- [x] Acknowledgments table with timestamp and device info
- [x] Notifications table for tracking sent notifications

## Backend API (tRPC Procedures)

- [x] Admin procedures for SOP CRUD operations
- [x] User procedures for fetching assigned SOPs
- [x] Acknowledgment submission procedure
- [x] Notification sending procedure
- [x] User management procedures (admin only)

## Frontend - Admin Interface

- [x] Admin dashboard layout
- [x] SOP upload functionality with department assignment
- [x] SOP list with management actions
- [x] User management interface
- [x] Acknowledgment tracking dashboard

## Frontend - User Interface

- [x] User dashboard showing pending SOPs
- [x] SOP detail view with acknowledgment form
- [x] Acknowledgment history page
- [x] Device information display

## PWA Features

- [x] Service worker registration
- [x] Push notification support
- [x] Offline support (basic)
- [x] Install prompt

## Security & Validation

- [ ] Role-based access control (RBAC)
- [ ] Input validation on all forms
- [ ] Device fingerprinting/UUID capture
- [ ] MAC address capture (if available)

## Testing & Documentation

- [ ] API endpoint testing
- [ ] User guide documentation
- [ ] Deployment guide

## GitHub Repository

- [ ] Initialize GitHub repository
- [ ] Push initial codebase
- [ ] Create README with setup instructions
