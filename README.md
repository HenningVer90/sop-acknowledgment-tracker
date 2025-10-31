# SOP Acknowledgment Tracker

A modern, scalable PWA (Progressive Web Application) for managing Standard Operating Procedures (SOPs) and tracking employee acknowledgments with timestamps and device verification.

## Overview

The SOP Acknowledgment Tracker ensures organizational accountability by providing a centralized platform where:

- **Admins** can upload SOPs, assign them to departments, and track acknowledgment compliance
- **Users** receive notifications of new SOPs, review procedures, and acknowledge receipt with verified device information
- **Managers** can audit acknowledgment history with timestamps and device identifiers for accountability

## Features

### Core Functionality

- **SOP Management**: Upload, edit, and manage Standard Operating Procedures
- **Department Organization**: Organize SOPs and users by department
- **User Management**: Assign users to departments and manage roles
- **Acknowledgment Tracking**: Capture verified acknowledgments with timestamps and device information
- **Notification System**: Real-time notifications for new SOPs
- **Audit Trail**: Complete history of all acknowledgments for compliance

### PWA Features

- **Offline Support**: Works offline with service worker caching
- **Push Notifications**: Real-time push notifications for new SOPs
- **Installable**: Can be installed as a standalone app on mobile and desktop
- **Responsive Design**: Works seamlessly on all devices

## Tech Stack

### Frontend
- **React 19** with TypeScript
- **Tailwind CSS 4** for styling
- **shadcn/ui** components for consistent UI
- **tRPC** for type-safe API communication
- **Wouter** for lightweight routing

### Backend
- **Express.js** for HTTP server
- **tRPC** for RPC API
- **Drizzle ORM** for database management
- **MySQL/TiDB** for data persistence

### Infrastructure
- **Service Workers** for PWA functionality
- **Manus OAuth** for authentication
- **S3 Storage** for file uploads

## Project Structure

```
├── client/                          # React frontend
│   ├── public/                      # Static assets & PWA files
│   │   ├── service-worker.js       # Service worker for offline support
│   │   ├── manifest.json           # PWA manifest
│   │   └── icons/                  # App icons
│   ├── src/
│   │   ├── pages/                  # Page components
│   │   │   ├── Home.tsx            # Landing page
│   │   │   ├── AdminDashboard.tsx  # Admin interface
│   │   │   └── UserDashboard.tsx   # User interface
│   │   ├── components/
│   │   │   ├── admin/              # Admin-specific components
│   │   │   ├── user/               # User-specific components
│   │   │   └── ui/                 # Reusable UI components
│   │   ├── hooks/
│   │   │   ├── useDeviceInfo.ts    # Device information capture
│   │   │   └── usePWA.ts           # PWA functionality
│   │   ├── lib/trpc.ts             # tRPC client setup
│   │   └── App.tsx                 # Main app component
│   └── package.json
│
├── server/                          # Express backend
│   ├── routers.ts                  # tRPC procedure definitions
│   ├── db.ts                       # Database query helpers
│   ├── storage.ts                  # S3 storage helpers
│   └── _core/                      # Core infrastructure
│
├── drizzle/                         # Database schema & migrations
│   ├── schema.ts                   # Table definitions
│   └── migrations/                 # Migration files
│
├── shared/                          # Shared types & constants
│   └── const.ts                    # Shared constants
│
└── package.json                     # Root package configuration
```

## Database Schema

### Tables

- **users**: User accounts with roles and department assignments
- **departments**: Department definitions
- **sops**: Standard Operating Procedures with metadata
- **acknowledgments**: SOP acknowledgment records with device info
- **notifications**: Push notifications for users
- **userDepartments**: Many-to-many mapping of users to departments

## Getting Started

### Prerequisites

- Node.js 18+ and pnpm
- MySQL 8.0+ or TiDB
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/HenningVer90/sop-acknowledgment-tracker.git
   cd sop-acknowledgment-tracker
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   
   Create a `.env.local` file in the root directory:
   ```env
   DATABASE_URL=mysql://user:password@localhost:3306/sop_tracker
   JWT_SECRET=your-secret-key-here
   VITE_APP_ID=your-app-id
   OAUTH_SERVER_URL=https://api.manus.im
   VITE_OAUTH_PORTAL_URL=https://portal.manus.im
   VITE_APP_TITLE=SOP Acknowledgment Tracker
   VITE_APP_LOGO=https://example.com/logo.png
   ```

4. **Initialize the database**
   ```bash
   pnpm db:push
   ```

5. **Start the development server**
   ```bash
   pnpm dev
   ```

   The application will be available at `http://localhost:3000`

## Development

### Project Commands

```bash
# Start development server
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview

# Run database migrations
pnpm db:push

# Generate database migrations
pnpm db:generate

# Type check
pnpm type-check

# Lint code
pnpm lint
```

### Adding Features

#### 1. Create Database Tables

Edit `drizzle/schema.ts`:
```typescript
export const myTable = mysqlTable("my_table", {
  id: int("id").autoincrement().primaryKey(),
  // ... columns
});
```

#### 2. Add Query Helpers

Add functions to `server/db.ts`:
```typescript
export async function getMyData() {
  const db = await getDb();
  return db.select().from(myTable);
}
```

#### 3. Create tRPC Procedures

Add to `server/routers.ts`:
```typescript
myFeature: router({
  list: protectedProcedure.query(async ({ ctx }) => {
    return db.getMyData();
  }),
}),
```

#### 4. Build Frontend UI

Create components in `client/src/pages/` or `client/src/components/`:
```typescript
const { data } = trpc.myFeature.list.useQuery();
```

#### 5. Push Database Changes

```bash
pnpm db:push
```

## API Documentation

### Authentication

The application uses Manus OAuth for authentication. All protected procedures require a valid session.

### tRPC Procedures

#### Departments
- `departments.list` - Get all departments
- `departments.get` - Get department by ID
- `departments.create` - Create new department (admin only)

#### SOPs
- `sops.list` - Get SOPs (filtered by user's departments)
- `sops.getById` - Get SOP by ID
- `sops.getByDepartment` - Get SOPs for a department
- `sops.create` - Create new SOP (admin only)
- `sops.update` - Update SOP (admin only)
- `sops.deactivate` - Deactivate SOP (admin only)

#### Acknowledgments
- `acknowledgments.submit` - Submit SOP acknowledgment
- `acknowledgments.getByUser` - Get user's acknowledgments
- `acknowledgments.getBySOPId` - Get acknowledgments for SOP (admin only)
- `acknowledgments.getStatus` - Check if user acknowledged SOP

#### Notifications
- `notifications.list` - Get user's notifications
- `notifications.markAsRead` - Mark notification as read
- `notifications.send` - Send notification (admin only)

#### Users
- `users.list` - Get all users (admin only)
- `users.updateDepartment` - Update user's department (admin only)
- `users.assignToDepartment` - Assign user to department (admin only)
- `users.removeFromDepartment` - Remove user from department (admin only)
- `users.getDepartments` - Get user's departments

## Deployment

### Prerequisites for Production

1. Set up a production MySQL/TiDB database
2. Configure environment variables for production
3. Set up HTTPS/SSL certificate
4. Configure CORS for your domain

### Deployment Steps

1. **Build the application**
   ```bash
   pnpm build
   ```

2. **Set production environment variables**
   ```bash
   export NODE_ENV=production
   export DATABASE_URL=your-production-db-url
   # ... other env vars
   ```

3. **Run migrations**
   ```bash
   pnpm db:push
   ```

4. **Start the server**
   ```bash
   pnpm start
   ```

### Docker Deployment

A Dockerfile is included for containerized deployment:

```bash
docker build -t sop-tracker .
docker run -p 3000:3000 -e DATABASE_URL=... sop-tracker
```

## Security Considerations

- **Authentication**: All sensitive operations require admin role verification
- **Device Verification**: Captures device UUID and IP address for audit trails
- **HTTPS**: Always use HTTPS in production
- **CORS**: Configure CORS to restrict API access to your domain
- **Database**: Use strong passwords and enable SSL for database connections
- **Secrets**: Never commit `.env` files; use environment variables

## Scalability

The application is designed to scale:

- **Database**: Use read replicas for high-traffic scenarios
- **Caching**: Implement Redis caching for frequently accessed data
- **CDN**: Serve static assets through a CDN
- **Load Balancing**: Deploy multiple instances behind a load balancer
- **Microservices**: Split features into separate services as needed

## Contributing

1. Create a feature branch: `git checkout -b feature/my-feature`
2. Commit changes: `git commit -am 'Add my feature'`
3. Push to branch: `git push origin feature/my-feature`
4. Create a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For issues, questions, or suggestions, please create an issue on GitHub or contact the development team.

## Roadmap

- [ ] Email notifications for SOP updates
- [ ] Bulk SOP upload via CSV
- [ ] Advanced analytics and reporting
- [ ] Mobile app (React Native)
- [ ] Integration with HR systems
- [ ] Multilingual support
- [ ] Custom branding options
- [ ] API documentation (Swagger/OpenAPI)

## Acknowledgments

Built with modern web technologies and best practices for reliability, scalability, and user experience.
