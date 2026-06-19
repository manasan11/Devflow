# DevFlow - Developer Collaboration Platform

> A production-ready MERN Stack application for software teams to manage projects, collaborate in real-time, track tasks, and ship products faster.

## ✨ Features

### Core Features
- **Authentication** - JWT with refresh tokens, email verification, forgot/reset password
- **Project Management** - Create, update, delete projects with members, roles, and permissions
- **Task Management** - Full CRUD with Kanban boards, drag & drop, status tracking
- **Real-time Chat** - Project-based group chat with typing indicators and message reactions
- **File Management** - Upload, preview, search, and download files via Cloudinary
- **Notifications** - Real-time notifications for task updates, mentions, and invitations
- **Calendar View** - Visualize deadlines, tasks, and events in a monthly calendar
- **Analytics Dashboard** - Charts for productivity, task completion, and project stats
- **Global Search** - Search across projects, tasks, users, and files
- **AI Assistant** - Generate README, documentation, commit messages, and more
- **Admin Panel** - User management, platform statistics, and moderation

### Technical Features
- Access + Refresh Token authentication with secure HTTP-only cookies
- Role-Based Access Control (Owner, Admin, Manager, Developer, Tester, Viewer)
- Real-time updates via Socket.io
- Cloudinary integration for file/image uploads
- Email service (verification, password reset, invitations)
- Comprehensive activity logging
- Rate limiting, Helmet security, CORS protection
- Responsive design (desktop, tablet, mobile)
- Dark/Light theme support
- Loading skeletons, empty states, and error handling

## 🛠️ Tech Stack

### Frontend
- **React 18** with Vite
- **Tailwind CSS** for styling
- **React Router DOM** for routing
- **Redux Toolkit** for state management
- **TanStack Query (React Query)** for server state
- **React Hook Form + Zod** for form validation
- **Framer Motion** for animations
- **Recharts** for charts
- **Lucide React** for icons
- **Socket.io Client** for real-time

### Backend
- **Node.js + Express.js**
- **MongoDB + Mongoose** (ODM)
- **JWT** (Access + Refresh Token)
- **Socket.io** for WebSocket communication
- **Cloudinary + Multer** for file uploads
- **Nodemailer** for emails
- **Helmet, CORS, Morgan, Rate Limiter** for security/logging
- **bcrypt** for password hashing

## 🚀 Installation

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Cloudinary account
- SMTP email service (Gmail, SendGrid, etc.)

### 1. Clone & Install
```bash
git clone <your-repo-url>
cd Devflow
npm run install:all
```

### 2. Environment Variables
Create `server/.env`.

### 3. Run Development
```bash
npm run dev
```

### 4. Build for Production
```bash
npm run build
npm start
```

## 📄 License

MIT
