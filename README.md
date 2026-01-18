# Task Management API

A production-ready RESTful API for task management built with NestJS, TypeScript, and MongoDB. Features JWT authentication, input validation, and business rule enforcement.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- MongoDB (local or Atlas)
- npm or yarn

### Installation

```bash
# Clone and navigate to project
cd task_ms_api

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your MongoDB connection string
# MONGODB_URI=mongodb://localhost:27017/task_management
# JWT_SECRET=your-secure-secret-key
# JWT_EXPIRATION=1d

# Start development server
npm run start:dev
```

The API will be available at `http://localhost:3000`

---

## 📋 API Endpoints

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/register` | Create new account | No |
| POST | `/auth/login` | Login & get JWT | No |
| GET | `/auth/me` | Get current user | Yes |

### Tasks

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/tasks` | Create task | Yes |
| GET | `/tasks` | Get all tasks | Yes |
| GET | `/tasks?status=pending` | Filter by status | Yes |
| GET | `/tasks/:id` | Get single task | Yes |
| PATCH | `/tasks/:id` | Update task | Yes |
| DELETE | `/tasks/:id` | Delete task | Yes |

### Request/Response Examples

#### Register
```bash
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123"
}

# Response 201
{
  "user": { "id": "...", "email": "user@example.com" },
  "accessToken": "eyJhbGc..."
}
```

#### Login
```bash
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123"
}

# Response 200
{
  "user": { "id": "...", "email": "user@example.com" },
  "accessToken": "eyJhbGc..."
}
```

#### Create Task
```bash
POST /tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Complete project",
  "description": "Finish the API implementation",
  "status": "pending",
  "dueDate": "2024-12-31"
}

# Response 201
{
  "id": "...",
  "title": "Complete project",
  "description": "Finish the API implementation",
  "status": "pending",
  "dueDate": "2024-12-31T00:00:00.000Z",
  "userId": "...",
  "createdAt": "...",
  "updatedAt": "..."
}
```

---

## 🛡️ Business Rules

### Completed Tasks Are Immutable

Once a task's status is set to `completed`, it **cannot be edited or deleted**. This ensures a reliable audit trail of completed work.

```bash
# Attempting to update a completed task returns 403
PATCH /tasks/:id
{ "title": "New title" }

# Response 403
{
  "statusCode": 403,
  "message": "Completed tasks cannot be edited. Create a new task instead.",
  "error": "Forbidden"
}
```

### User Data Isolation

Users can only access their own tasks. All task queries are automatically filtered by the authenticated user's ID.

---

## 🏗️ Architecture & Design Decisions

### Project Structure

```
src/
├── auth/                 # Authentication module
│   ├── dto/              # Login/Register DTOs
│   ├── guards/           # JwtAuthGuard
│   ├── strategies/       # Passport JWT strategy
│   ├── decorators/       # @CurrentUser() decorator
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   └── auth.module.ts
├── tasks/                # Task management module
│   ├── dto/              # Create/Update/Filter DTOs
│   ├── schemas/          # Mongoose Task schema
│   ├── tasks.controller.ts
│   ├── tasks.service.ts
│   └── tasks.module.ts
├── users/                # User data module
│   └── schemas/          # Mongoose User schema
├── common/               # Shared utilities
│   └── filters/          # Exception filters
├── app.module.ts         # Root module
└── main.ts               # Application bootstrap
```

### Why This Architecture?

1. **Modular Design**: Each feature (auth, tasks) is self-contained, making the codebase scalable and maintainable.

2. **Separation of Concerns**:
   - Controllers handle HTTP (routes, status codes)
   - Services handle business logic
   - DTOs handle validation
   - Guards handle authentication

3. **Dependency Injection**: All components are loosely coupled via NestJS DI, enabling easy testing and swapping implementations.

### Technology Choices

| Choice | Rationale |
|--------|-----------|
| **NestJS** | Opinionated structure, TypeScript-first, excellent DI |
| **Mongoose** | Flexible schema design, mature ODM for MongoDB |
| **Passport-JWT** | Industry-standard JWT handling, NestJS integration |
| **class-validator** | Decorator-based validation, DTOs are self-documenting |
| **bcrypt** | Battle-tested password hashing with built-in salt |

---

## 📈 Scaling Strategies

### How would you scale this application for millions of users?

#### 1. **Horizontal Scaling**
- Deploy multiple API instances behind a load balancer (e.g., AWS ALB, nginx)
- NestJS is stateless by design, enabling easy horizontal scaling
- Use sticky sessions or JWT (already implemented) for authentication

#### 2. **Database Scaling**
- **Read Replicas**: Use MongoDB replica sets for read-heavy workloads
- **Sharding**: Shard by userId for even data distribution
- **Indexing**: Add compound indexes on frequently queried fields:
  ```javascript
  // Already beneficial for our queries
  db.tasks.createIndex({ userId: 1, status: 1 })
  db.tasks.createIndex({ userId: 1, createdAt: -1 })
  ```

#### 3. **Caching Layer**
- Add Redis for caching frequently accessed data
- Cache user sessions, task counts, filter results
- Use cache invalidation on writes

#### 4. **API Gateway**
- Kong, AWS API Gateway, or similar for:
  - Rate limiting
  - Request throttling
  - API versioning
  - Analytics

#### 5. **Containerization**
- Docker containers for consistent deployments
- Kubernetes for orchestration, auto-scaling, and self-healing

---

## ⏰ Background Jobs

### How would you implement background job processing?

#### Recommended: BullMQ with Redis

```typescript
// Install: npm install @nestjs/bull bull
// Ideal for: email notifications, task reminders, report generation

@Processor('task-notifications')
export class TaskNotificationProcessor {
  @Process('due-reminder')
  async handleDueReminder(job: Job) {
    // Send email/push notification for tasks due soon
    const { userId, taskId } = job.data;
    await this.notificationService.sendDueReminder(userId, taskId);
  }
}

// Add job from service
await this.taskQueue.add('due-reminder', { userId, taskId }, {
  delay: 24 * 60 * 60 * 1000, // 24 hours before due
});
```

#### Use Cases for This API:

1. **Task Due Date Reminders**
   - Scheduled job checks for tasks due within 24 hours
   - Sends email/push notifications to users

2. **Overdue Task Escalation**
   - Daily job marks overdue tasks and notifies users
   - Could auto-update status or escalate to managers

3. **Analytics & Reporting**
   - Nightly job calculates task completion stats
   - Generates weekly productivity reports

4. **Data Cleanup**
   - Monthly job archives old completed tasks
   - Removes orphaned data

#### Alternative: Agenda.js

For MongoDB-native scheduling (no Redis required):
```typescript
// Uses MongoDB for job storage
// Good for simpler use cases or when Redis isn't available
```

---

## 🔧 Development

### Available Scripts

```bash
npm run start:dev    # Development with hot reload
npm run start:prod   # Production mode
npm run build        # Build for production
npm run lint         # Run ESLint
npm run test         # Run unit tests
npm run test:e2e     # Run e2e tests
```

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | Required |
| `JWT_SECRET` | Secret for JWT signing | Required |
| `JWT_EXPIRATION` | Token expiration time | `1d` |
| `PORT` | Server port | `3000` |

---

## 📝 HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success (GET, PATCH, DELETE) |
| 201 | Created (POST) |
| 400 | Validation error |
| 401 | Unauthorized (no/invalid token) |
| 403 | Forbidden (business rule violation) |
| 404 | Not found |
| 409 | Conflict (duplicate email) |
| 500 | Internal server error |

---

## 📄 License

MIT
