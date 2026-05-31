# Smart CV - Full Stack Application

## Project Structure
```
smart-cv/
├── backend/     # Node.js + Express + MongoDB API
├── mobile/      # React Native (Expo) mobile app
└── admin/       # React.js web admin panel
```

## Quick Start

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and OpenAI API key
npm run dev
```

### 2. Mobile App Setup
```bash
cd mobile
npm install
npx expo start
```

### 3. Admin Panel Setup
```bash
cd admin
npm install
npm start
# Opens at http://localhost:3000
```

## Creating Admin Account
Register normally, then update the user role in MongoDB:
```js
db.users.updateOne({ email: "admin@smartcv.com" }, { $set: { role: "admin" } })
```

## Features
- **CV Builder** - 6 templates, AI scoring, share/download
- **AI Cover Letter** - Auto-generated personalized letters
- **Job Board** - Post, search, filter, apply
- **Real-time Notifications** - Socket.io powered
- **Admin Panel** - Full user/job/application management
- **3 User Roles** - Job Seeker, Employer, Admin
