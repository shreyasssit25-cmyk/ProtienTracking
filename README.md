# 🍎 Nuricheck - Health and Nutrition Tracking System

A complete production-ready MERN stack web application for tracking daily protein intake, calculating protein requirements, and sending email notifications.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Application Flow](#application-flow)
- [Database Schema](#database-schema)

## ✨ Features

- **User Authentication**: JWT-based authentication with OTP verification
- **Profile Management**: Create and manage user profiles with health information
- **Protein Calculation**: Automatic calculation of daily protein requirements based on weight and goals
- **Food Tracking**: Track daily meals (breakfast, lunch, dinner, snacks)
- **Protein Prediction**: Intelligent protein extraction from food text input
- **Email Notifications**: Automated email notifications with protein tracking summary
- **Modern UI**: Responsive design with Tailwind CSS
- **Clean Architecture**: MVC pattern with proper separation of concerns

## 🛠 Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Nodemailer** - Email notifications

### Frontend
- **React.js** - UI library
- **React Router** - Routing
- **Axios** - HTTP client
- **Tailwind CSS** - Styling

## 📁 Project Structure

```
nuricheck/
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── profileController.js
│   │   └── foodController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Profile.js
│   │   └── Food.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── profileRoutes.js
│   │   └── foodRoutes.js
│   ├── utils/
│   │   ├── generateToken.js
│   │   ├── generateOTP.js
│   │   ├── calculateProtein.js
│   │   ├── proteinDataset.js
│   │   └── emailService.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   └── PrivateRoute.js
│   │   ├── context/
│   │   │   └── AuthContext.js
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── OTPVerification.js
│   │   │   ├── Profile.js
│   │   │   ├── Dashboard.js
│   │   │   └── FoodEntry.js
│   │   ├── utils/
│   │   │   └── api.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   ├── tailwind.config.js
│   └── .env.example
│
└── README.md
```

## 🚀 Installation

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd nuricheck
```

### Step 2: Backend Setup

```bash
cd backend
npm install
```

### Step 3: Frontend Setup

```bash
cd ../frontend
npm install
```

## ⚙️ Configuration

### Backend Environment Variables

Create a `.env` file in the `backend` directory:

```bash
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/nuricheck
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=nuricheck@example.com
```

**Note**: For Gmail, you need to generate an App Password:
1. Go to Google Account settings
2. Enable 2-Step Verification
3. Generate an App Password
4. Use that password in `EMAIL_PASS`

### Frontend Environment Variables

Create a `.env` file in the `frontend` directory:

```bash
REACT_APP_API_URL=http://localhost:5000
```

## 🏃 Running the Application

### Start MongoDB

Make sure MongoDB is running on your system:

```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
# or
mongod
```

### Start Backend Server

```bash
cd backend
npm run dev
```

The backend server will run on `http://localhost:5000`

### Start Frontend Development Server

Open a new terminal:

```bash
cd frontend
npm start
```

The frontend will run on `http://localhost:3000`

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### Register User
```
POST /api/auth/register
Content-Type: application/json

Body:
{
  "username": "john_doe",
  "email": "john@example.com",
  "phone": "1234567890",
  "password": "password123"
}

Response:
{
  "success": true,
  "message": "Registration successful. Please verify OTP.",
  "data": {
    "userId": "...",
    "otp": "123456",
    "email": "john@example.com"
  }
}
```

#### Verify OTP
```
POST /api/auth/verify-otp
Content-Type: application/json

Body:
{
  "email": "john@example.com",
  "otp": "123456"
}

Response:
{
  "success": true,
  "message": "OTP verified successfully. You can now login."
}
}
```

#### Login
```
POST /api/auth/login
Content-Type: application/json

Body:
{
  "email": "john@example.com",
  "password": "password123"
}

Response:
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "jwt_token_here",
    "user": {
      "id": "...",
      "username": "john_doe",
      "email": "john@example.com",
      "phone": "1234567890"
    }
  }
}
```

### Profile Endpoints (Protected)

#### Create/Update Profile
```
POST /api/profile
Authorization: Bearer <token>
Content-Type: application/json

Body:
{
  "height": 175,
  "weight": 70,
  "diseases": ["BP", "Diabetes"],
  "goal": "Bulking"
}

Response:
{
  "success": true,
  "message": "Profile saved successfully",
  "data": {
    "profile": {
      "height": 175,
      "weight": 70,
      "diseases": ["BP", "Diabetes"],
      "goal": "Bulking",
      "proteinRequirement": 140
    }
  }
}
```

#### Get Profile
```
GET /api/profile
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "profile": {
      "height": 175,
      "weight": 70,
      "diseases": ["BP", "Diabetes"],
      "goal": "Bulking",
      "proteinRequirement": 140
    }
  }
}
```

### Food Endpoints (Protected)

#### Add/Update Today's Food
```
POST /api/food
Authorization: Bearer <token>
Content-Type: application/json

Body:
{
  "breakfast": "2 eggs, 100g chicken breast",
  "lunch": "150g salmon, 200g brown rice",
  "dinner": "200g beef, vegetables",
  "snacks": "50g almonds"
}

Response:
{
  "success": true,
  "message": "Food entry saved successfully. Email notification sent.",
  "data": {
    "food": {
      "breakfast": "2 eggs, 100g chicken breast",
      "lunch": "150g salmon, 200g brown rice",
      "dinner": "200g beef, vegetables",
      "snacks": "50g almonds",
      "proteinConsumed": 125.5
    },
    "proteinTracking": {
      "requiredProtein": 140,
      "consumedProtein": 125.5,
      "remainingProtein": 14.5
    }
  }
}
```

#### Get Today's Food
```
GET /api/food/today
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "food": {
      "breakfast": "2 eggs, 100g chicken breast",
      "lunch": "150g salmon, 200g brown rice",
      "dinner": "200g beef, vegetables",
      "snacks": "50g almonds",
      "proteinConsumed": 125.5
    },
    "proteinTracking": {
      "requiredProtein": 140,
      "consumedProtein": 125.5,
      "remainingProtein": 14.5
    }
  }
}
```

#### Get Meal History
```
GET /api/food/history?limit=7
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "history": [
      {
        "breakfast": "...",
        "lunch": "...",
        "dinner": "...",
        "snacks": "...",
        "proteinConsumed": 125.5,
        "date": "2024-01-15T00:00:00.000Z"
      }
    ]
  }
}
```

## 🔄 Application Flow

1. **Registration**: User registers with username, email, phone, and password
2. **OTP Verification**: System generates 6-digit OTP (displayed in UI for demo)
3. **Login**: User logs in with email and password
4. **Profile Creation**: User creates profile with height, weight, health conditions, and goal
5. **Protein Calculation**: System calculates daily protein requirement:
   - Bulking: weight × 2
   - Leaning: weight × 1.6
   - Maintaining Health: weight × 1
6. **Food Entry**: User enters daily meals
7. **Protein Prediction**: System extracts protein from food text using predefined dataset
8. **Email Notification**: System sends email with protein tracking summary

## 🗄️ Database Schema

### User
```javascript
{
  username: String (required, unique),
  email: String (required, unique),
  phone: String (required, unique),
  password: String (required, hashed),
  otp: String,
  otpExpiry: Date,
  isVerified: Boolean (default: false),
  createdAt: Date,
  updatedAt: Date
}
```

### Profile
```javascript
{
  userId: ObjectId (ref: User, required, unique),
  height: Number (required, 50-300),
  weight: Number (required, 20-500),
  diseases: [String] (enum: BP, Diabetes, PCOD, Kidney Disease, Heart Disease),
  goal: String (required, enum: Bulking, Leaning, Maintaining Health),
  proteinRequirement: Number (required),
  createdAt: Date,
  updatedAt: Date
}
```

### Food
```javascript
{
  userId: ObjectId (ref: User, required),
  date: Date (required),
  breakfast: String,
  lunch: String,
  dinner: String,
  snacks: String,
  proteinConsumed: Number (default: 0),
  createdAt: Date,
  updatedAt: Date
}
```

## 🧪 Testing the Application

### Test Registration Flow

1. Navigate to `http://localhost:3000/register`
2. Fill in registration form
3. Note the OTP displayed in the response
4. Go to OTP verification page
5. Enter the OTP
6. Login with credentials

### Test Food Entry

1. Create profile after login
2. Go to Food Entry page
3. Enter meals like:
   - Breakfast: "2 eggs, 100g chicken breast"
   - Lunch: "150g salmon, 200g brown rice"
   - Dinner: "200g beef"
4. Submit and check email for notification

## 📝 Protein Dataset

The system includes a comprehensive protein dataset with common foods. Examples:
- Chicken: 27g per 100g
- Eggs: 13g per 100g
- Salmon: 25g per 100g
- Almonds: 21g per 100g

See `backend/utils/proteinDataset.js` for the complete list.

## 🔒 Security Features

- Password hashing with bcryptjs
- JWT token authentication
- Protected routes with middleware
- Input validation
- OTP expiration (10 minutes)

## 📧 Email Configuration

The application sends beautiful HTML emails with:
- Daily protein requirement
- Protein consumed
- Remaining protein needed
- Progress visualization

Make sure to configure email settings in `.env` file.

## 🐛 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check `MONGODB_URI` in `.env`

### Email Not Sending
- Verify email credentials
- For Gmail, use App Password
- Check email service logs

### CORS Issues
- Ensure backend CORS is configured
- Check frontend API URL

## 📄 License

This project is open source and available under the MIT License.

## 👨‍💻 Development

### Backend Development
```bash
cd backend
npm run dev  # Uses nodemon for auto-restart
```

### Frontend Development
```bash
cd frontend
npm start  # Runs on http://localhost:3000
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

For issues and questions, please open an issue on the repository.

---

**Built with ❤️ using MERN Stack**



