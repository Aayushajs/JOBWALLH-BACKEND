# 🚀 Job Portal - Backend API

A robust, scalable RESTful API for a modern job portal platform built with Node.js, Express, MongoDB, and Socket.IO. Supports real-time notifications, file uploads, email services, and premium membership features.

![Node.js](https://img.shields.io/badge/Node.js-18.x-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-6.x-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4.x-010101?style=for-the-badge&logo=socket.io&logoColor=white)

## ✨ Features

### 🔐 Authentication & Authorization
- **JWT Authentication** - Secure token-based authentication
- **Role-Based Access Control** - Student and Recruiter roles
- **Cookie Management** - Secure httpOnly cookies
- **Session Management** - Automatic token expiration

### 👥 User Management
- **User Registration** - Student and Recruiter signup
- **Profile Management** - Update profile, photo, and resume
- **Premium Membership** - Multiple premium plans with expiry tracking
- **Password Security** - Bcrypt hashing

### 💼 Job Management
- **CRUD Operations** - Create, read, update, delete jobs
- **Advanced Filtering** - Filter by keyword, location, salary
- **Job Types** - Full-time, Part-time, Contract, Internship
- **Premium Jobs** - Featured job postings for premium recruiters
- **Application Tracking** - Track applicants per job

### 📝 Application Management
- **Apply for Jobs** - One-click application system
- **Status Updates** - Pending, Accepted, Rejected
- **Real-Time Notifications** - Socket.IO events on status change
- **Applicant Filtering** - Search and filter applicants
- **Bulk Actions** - Accept/reject multiple applications

### 🏢 Company Management
- **Company Profiles** - Create and manage companies
- **Logo Upload** - Cloudinary integration
- **Company Details** - Name, description, website, location
- **Multi-Company Support** - Recruiters can manage multiple companies

### 📚 Course Management
- **Course CRUD** - Create, read, update, delete courses
- **Video Content** - YouTube video integration
- **Premium Courses** - Exclusive courses for premium members
- **Enrollment Tracking** - Track course enrollments

### 🎨 Banner Management
- **Dynamic Banners** - Create promotional banners
- **Image Upload** - Cloudinary integration
- **Active/Inactive Status** - Control banner visibility

### 📧 Email Services
- **Application Emails** - Automated email on job application
- **Status Update Emails** - Email notifications on application status change
- **SMTP Integration** - Gmail SMTP with SSL
- **Email Templates** - Professional HTML email templates

### 🔔 Real-Time Features
- **Socket.IO Integration** - Bidirectional real-time communication
- **Room Management** - User-specific and broadcast rooms
- **Event Emitters** - New job, status update events
- **Connection Management** - Automatic reconnection handling

### ☁️ Cloud Services
- **Cloudinary Integration** - Image and file storage
- **File Uploads** - Resume, profile photo, company logo
- **DataURI Conversion** - Efficient file handling

## 🛠️ Tech Stack

### Core
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM

### Authentication
- **JWT** - JSON Web Tokens
- **Bcrypt** - Password hashing
- **Cookie-parser** - Cookie management

### File Handling
- **Multer** - File upload middleware
- **Cloudinary** - Cloud storage
- **DataURI-parser** - File conversion

### Real-Time
- **Socket.IO** - WebSocket communication
- **HTTP Server** - Socket.IO integration

### Email
- **Nodemailer** - Email sending
- **Gmail SMTP** - Email service

### Security & Utilities
- **CORS** - Cross-Origin Resource Sharing
- **Dotenv** - Environment variables
- **Express Validator** - Input validation

## 📦 Installation

### Prerequisites
- Node.js 18.x or higher
- MongoDB 6.x or higher
- npm or yarn
- Git
- Cloudinary account
- Gmail account (for SMTP)

### Setup Instructions

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/job-backend.git
cd job-backend
```

2. **Install dependencies**
```bash
npm install
# or
yarn install
```

3. **Configure environment variables**

Create a `config/config.env` file:
```env
# Server Configuration
PORT=8000
NODE_ENV=development

# Database
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/jobportal

# JWT
SECRET_KEY=your_super_secret_jwt_key_here

# Cloudinary
CLOUD_NAME=your_cloudinary_cloud_name
API_KEY=your_cloudinary_api_key
API_SECRET=your_cloudinary_api_secret

# Email Configuration (Gmail SMTP)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_specific_password

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173
```

4. **Start MongoDB**
```bash
# If using local MongoDB
mongod
```

5. **Start the server**
```bash
# Development mode with nodemon
npm run dev

# Production mode
npm start
```

The API will be available at `http://localhost:8000`

## 🏗️ Project Structure

```
backend/
├── config/
│   └── config.env          # Environment variables
├── controllers/
│   ├── user.controller.js        # User authentication & profile
│   ├── job.controller.js         # Job CRUD operations
│   ├── application.controller.js # Application management
│   ├── company.controller.js     # Company management
│   ├── coursesController.js      # Course management
│   └── bannerController.js       # Banner management
├── middlewares/
│   ├── isAuthenticated.js  # JWT verification middleware
│   └── mutler.js           # File upload middleware
├── models/
│   ├── user.model.js       # User schema
│   ├── job.model.js        # Job schema
│   ├── application.model.js # Application schema
│   ├── company.model.js    # Company schema
│   ├── courseModel.js      # Course schema
│   └── banner.js           # Banner schema
├── routes/
│   ├── user.route.js       # User routes
│   ├── job.route.js        # Job routes
│   ├── application.route.js # Application routes
│   ├── company.route.js    # Company routes
│   ├── courseRoutes.js     # Course routes
│   └── bannerRoutes.js     # Banner routes
├── utils/
│   ├── db.js               # MongoDB connection
│   ├── cloudinary.js       # Cloudinary configuration
│   ├── datauri.js          # DataURI parser
│   └── mailer.js           # Email service
├── index.js                # Entry point
└── package.json            # Dependencies
```

## 📡 API Endpoints

### Authentication & Users
```
POST   /api/v1/user/register          # Register new user
POST   /api/v1/user/login             # User login
GET    /api/v1/user/logout            # User logout
POST   /api/v1/user/profile/update    # Update profile
```

### Jobs
```
POST   /api/v1/job/post               # Post new job (Recruiter)
GET    /api/v1/job/get                # Get all jobs
GET    /api/v1/job/getadminjobs       # Get recruiter's jobs
GET    /api/v1/job/get/:id            # Get single job
```

### Applications
```
GET    /api/v1/application/apply/:id  # Apply for job
GET    /api/v1/application/get        # Get user's applications
GET    /api/v1/application/:id/applicants  # Get job applicants (Recruiter)
POST   /api/v1/application/status/:id/update  # Update application status (Recruiter)
```

### Companies
```
POST   /api/v1/company/register       # Register company
GET    /api/v1/company/get            # Get all companies
GET    /api/v1/company/get/:id        # Get single company
PUT    /api/v1/company/update/:id     # Update company
```

### Courses
```
POST   /api/v1/courses                # Create course
GET    /api/v1/courses                # Get all courses
GET    /api/v1/courses/:id            # Get single course
PUT    /api/v1/courses/:id            # Update course
DELETE /api/v1/courses/:id            # Delete course
```

### Banners
```
POST   /api/v1/banners                # Create banner
GET    /api/v1/banners                # Get all banners
GET    /api/v1/banners/:id            # Get single banner
PUT    /api/v1/banners/:id            # Update banner
DELETE /api/v1/banners/:id            # Delete banner
```

## 🔌 Socket.IO Events

### Server Events (Emit)
```javascript
// New job posted
socket.to('jobs_room').emit('newJob', {
  job: jobObject,
  message: 'New job posted',
  timestamp: Date
});

// Application status updated
socket.to(`user_${userId}`).emit('applicationStatusUpdate', {
  application: applicationObject,
  status: 'accepted',
  message: 'Application accepted',
  timestamp: Date
});
```

### Client Events (Listen)
```javascript
// Join user room
socket.on('join', (userId) => {
  socket.join(`user_${userId}`);
});

// Join jobs broadcast room
socket.on('joinJobsRoom', () => {
  socket.join('jobs_room');
});
```

## 📊 Database Schema

### User Schema
```javascript
{
  fullname: String (required),
  email: String (required, unique),
  phoneNumber: Number,
  password: String (required),
  role: String (student/recruiter),
  profile: {
    bio: String,
    skills: [String],
    resume: String (URL),
    resumeOriginalName: String,
    company: ObjectId,
    profilePhoto: String (URL)
  },
  premiumPlans: [{
    planName: String,
    expiryDate: Date,
    purchaseDate: Date
  }]
}
```

### Job Schema
```javascript
{
  title: String (required),
  description: String (required),
  requirements: [String],
  salary: Number,
  experienceLevel: Number,
  location: String,
  jobType: String,
  position: Number,
  company: ObjectId (required),
  created_by: ObjectId (required),
  applications: [ObjectId],
  isPremium: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Application Schema
```javascript
{
  job: ObjectId (required),
  applicant: ObjectId (required),
  status: String (pending/accepted/rejected),
  createdAt: Date,
  updatedAt: Date
}
```

### Company Schema
```javascript
{
  name: String (required, unique),
  description: String,
  website: String,
  location: String,
  logo: String (URL),
  userId: ObjectId (required),
  createdAt: Date,
  updatedAt: Date
}
```

## 🔐 Authentication Middleware

```javascript
// Protect routes
const isAuthenticated = async (req, res, next) => {
  try {
    const token = req.cookies.token;
    if (!token) {
      return res.status(401).json({
        message: "User not authenticated",
        success: false
      });
    }
    const decode = jwt.verify(token, process.env.SECRET_KEY);
    req.id = decode.userId;
    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid token",
      success: false
    });
  }
};
```

## 📧 Email Configuration

### Gmail SMTP Setup
1. Enable 2-Step Verification in Google Account
2. Generate App Password: Google Account → Security → 2-Step Verification → App Passwords
3. Use App Password in `EMAIL_PASS` environment variable

### Email Service
```javascript
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});
```

## ☁️ Cloudinary Setup

```javascript
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.API_KEY,
  api_secret: process.env.API_SECRET
});

// Upload file
const result = await cloudinary.uploader.upload(fileUri, {
  folder: 'job-portal',
  resource_type: 'auto'
});
```

## 🚀 Deployment

### Render Deployment

1. **Create Render account** at [render.com](https://render.com)

2. **Create Web Service**
   - Connect GitHub repository
   - Select branch: `main`
   - Build Command: `npm install`
   - Start Command: `node index.js`

3. **Environment Variables**
   Add all variables from `config.env` in Render dashboard

4. **Deploy**
   - Render will automatically deploy on push to main branch

### Environment Setup
```bash
# Production
NODE_ENV=production
PORT=8000
FRONTEND_URL=https://your-frontend-url.netlify.app
```

## 🧪 Available Scripts

```bash
# Development with nodemon
npm run dev

# Production
npm start

# Install dependencies
npm install
```

## 🔒 Security Best Practices

- ✅ **JWT Authentication** - Secure token-based auth
- ✅ **Password Hashing** - Bcrypt with salt rounds
- ✅ **HTTP-Only Cookies** - XSS protection
- ✅ **CORS Configuration** - Restricted origins
- ✅ **Input Validation** - Sanitize user inputs
- ✅ **Rate Limiting** - Prevent API abuse (recommended)
- ✅ **Environment Variables** - Sensitive data protection
- ✅ **SSL/TLS** - HTTPS in production

## 📊 Performance Optimization

- **Database Indexing** - Indexed email, company fields
- **Pagination** - Limit results for large datasets
- **Caching** - Redis caching (recommended)
- **Connection Pooling** - MongoDB connection optimization
- **Lazy Loading** - Populate only required fields

## 🐛 Common Issues & Solutions

### Issue: MongoDB Connection Failed
**Solution**: Check MONGO_URI format and network access in MongoDB Atlas.

### Issue: Cloudinary Upload Failed
**Solution**: Verify API credentials and folder permissions.

### Issue: Email Not Sending
**Solution**: 
- Use App Password, not regular Gmail password
- Enable less secure apps (or use OAuth2)
- Check port 465 (SSL) or 587 (TLS)

### Issue: CORS Error
**Solution**: Add frontend URL to CORS configuration.

### Issue: Socket.IO Not Connecting
**Solution**: Ensure HTTP server wraps Express app correctly.

## 📝 API Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message"
}
```

## 🧪 Testing

### Test with Postman
1. Import API collection
2. Set environment variables
3. Test authentication flow
4. Test CRUD operations

### Manual Testing
```bash
# Register user
curl -X POST http://localhost:8000/api/v1/user/register \
  -H "Content-Type: application/json" \
  -d '{"fullname":"Test User","email":"test@example.com","password":"password123","role":"student"}'

# Login
curl -X POST http://localhost:8000/api/v1/user/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👏 Acknowledgments

- **Express.js** - Fast, unopinionated web framework
- **MongoDB** - Flexible NoSQL database
- **Socket.IO** - Real-time engine
- **Cloudinary** - Media management platform
- **Nodemailer** - Email sending made easy

---

**Built with ❤️ by Aayush**

🌟 Star this repo if you find it helpful!

## 📞 Support

For issues or questions:
- 📧 Email: support@jobportal.com
- 💬 Discord: [Join Server](#)
- 🐛 Issues: [GitHub Issues](https://github.com/yourusername/job-backend/issues)
