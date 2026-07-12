# 💬 Chat App — Real-Time Full-Stack Messaging Platform

> **🌐 Live Backend Server URL:** [https://chat-uqn7.onrender.com](https://chat-uqn7.onrender.com) *(Deployed and Live on Render)*
>
> **🔑 Demo / Test Credentials (for instant testing):**
> * **Demo User 1:** `Email: arya@gmail.com` | `Password: 123456`
> * **Demo User 2:** `Email: natasha@gmail.com` | `Password: 123456`
> *(Tip: Log into User 1 on your phone and User 2 on an emulator/second device to test instant double checkmarks `✓✓` and live typing right before your eyes!)*

A modern, high-performance, real-time 1-on-1 chat application built with **React Native (Expo)**, **Node.js/Express**, **MongoDB**, and **Socket.IO**. Designed with sleek aesthetics inspired by iMessage and Telegram, featuring zero-latency WebSockets, live typing indicators, online presence tracking, instant single/double checkmark read receipts, and rich photo sharing.

---

## ✨ Key Features

* ⚡ **Real-Time Bidirectional Messaging:** Instantaneous 1-on-1 chat delivery powered by Socket.IO WebSockets without any page refreshing or polling.
* ✅ **Live Read Receipts (Ticks System):**
  * `✓` **Single Tick:** Message successfully sent and stored on the server.
  * `✓✓` **Blue Double Ticks:** Recipient has opened and read your message (updates instantly on both devices over live WebSockets!).
* 🟢 **Real-Time Online & Offline Presence:** Active status indicators (`isOnline` badges) update dynamically across the contacts list and chat headers as users connect and disconnect.
* ✍️ **Live Typing Indicators:** Animated typing bubbles (`User is typing...`) alert you in real-time when your contact is composing a message.
* 📱 **Smart Home Conversations List:** Active chats automatically sort to the top, displaying the latest message preview (`"You: Hey"` or `"📷 Photo"`), unread message count badges, and formatted relative timestamps (`formatTime`).
* 📸 **Rich Photo & Avatar Uploads:** Integrated with `expo-image-picker` and **Cloudinary** for seamless profile picture updates and high-speed chat image sharing.
* 🔐 **Secure JWT Authentication:** Encrypted passwords with `bcryptjs`, JSON Web Token (`JWT`) authentication, and persistent mobile session management (`AsyncStorage`).
* 🎨 **Premium UI/UX & Safe Area Layouts:** Built with custom royal blue design tokens (`COLORS`) and full navigation bar / status bar overlap protection (`react-native-safe-area-context`).
* 📦 **Standalone Android APK Ready:** Configured with EAS (`eas.json`) to cleanly generate installable `.apk` binaries that connect seamlessly to cloud-hosted backend servers.

---

## 🏗️ Project Architecture & Structure

```text
chatApp/
├── backend/                  # Node.js + Express + Socket.IO Server
│   ├── src/
│   │   ├── config/           # Database (MongoDB) and Cloudinary setup
│   │   ├── controllers/      # Auth & Message HTTP REST controllers
│   │   ├── middleware/       # JWT verification & error handling
│   │   ├── models/           # Mongoose schemas (User, Message)
│   │   ├── routes/           # REST API routes (/api/auth, /api/message)
│   │   ├── services/         # Business logic layer & database queries
│   │   ├── socket/           # Centralized Socket.IO event relays
│   │   └── server.js         # Entry point & HTTP/Socket server init
│   └── package.json
│
└── client/                   # React Native + Expo Mobile Application
    ├── src/
    │   ├── api/              # Axios instance with automatic JWT interceptors
    │   ├── components/       # Reusable UI components (MessageBubble, ChatHeader, etc.)
    │   ├── constants/        # Theme color palette & dynamic network config (`config.js`)
    │   ├── context/          # AuthContext & real-time SocketContext providers
    │   ├── navigation/       # Native Stack Navigator setup
    │   ├── screens/          # SplashScreen, Login, Signup, ChatScreen, Profile
    │   ├── services/         # API service wrappers (`message.service.js`, etc.)
    │   └── utils/            # Time formatters & input validators
    ├── app.json              # Expo application manifest
    ├── eas.json              # EAS build configuration (`buildType: "apk"`)
    └── package.json
```

---

## 🚀 Getting Started Locally

### 1. Prerequisites
* [Node.js](https://nodejs.org/) (`v18+` recommended)
* [pnpm](https://pnpm.io/) or [npm](https://www.npmjs.com/)
* [MongoDB Atlas](https://www.mongodb.com/atlas) connection URI
* [Cloudinary](https://cloudinary.com/) API credentials
* [Expo Go](https://expo.dev/client) app installed on your Android/iOS device (or Android Studio emulator)

---

### 2. Backend Setup (`backend/`)

1. Navigate into the `backend/` directory:
   ```bash
   cd backend
   pnpm install
   ```
2. Create a `.env` file inside `backend/` with the following keys:
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/chatApp?retryWrites=true&w=majority
   JWT_SECRET=your_super_secret_jwt_key
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   ```
3. Start the development server:
   ```bash
   pnpm dev
   ```
   *Server will run on `http://localhost:5000` and listen for Socket.IO connections.*

---

### 3. Mobile Client Setup (`client/`)

1. Navigate into the `client/` directory from a new terminal window:
   ```bash
   cd client
   pnpm install
   ```
2. Create a `.env` file inside `client/` pointing to your backend address:
   * **If testing locally via home Wi-Fi:** Find your PC's IPv4 address (`ipconfig` on Windows) and set:
     ```env
     EXPO_PUBLIC_API_URL=http://192.168.0.100:5000
     ```
   * **If connecting to your deployed cloud backend (`Render` / `Railway`):**
     ```env
     EXPO_PUBLIC_API_URL=https://chat-uqn7.onrender.com
     ```
3. Start the Expo development bundler:
   ```bash
   npx expo start
   ```
4. Scan the QR code with your phone using **Expo Go** (Android) or your **Camera app** (iOS).

---

## 📱 Building Standalone Android APK (`eas build`)

To build a direct, installable `.apk` file for Android devices:

1. Make sure your `client/.env` file contains your **production cloud backend URL** (`EXPO_PUBLIC_API_URL=https://chat-uqn7.onrender.com`).
2. Install the EAS CLI globally:
   ```bash
   npm install -g eas-cli
   ```
3. Log into your Expo account:
   ```bash
   eas login
   ```
4. Navigate inside `client/` and run the APK build profile:
   ```bash
   cd client
   eas build -p android --profile preview
   ```
5. Once the cloud build completes (~4 minutes), download the `.apk` directly to your Android device or scan the generated QR code to install!

---

## 🛠️ Tech Stack & Dependencies

### Backend
* **Express.js (`4.19.2`)**: RESTful API framework
* **Socket.IO (`4.7.5`)**: Real-time event-driven WebSocket server (`connection`, `sendMessage`, `markSeen`, `typing`)
* **Mongoose (`8.4.0`)**: Object Data Modeling (ODM) for MongoDB
* **Cloudinary (`2.2.0`)**: Secure cloud storage for user avatars and chat image attachments
* **JsonWebToken (`9.0.2`) & Bcryptjs (`2.4.3`)**: Authentication token generation and password hashing
* **CORS & Morgan**: Cross-Origin HTTP requests & API request logging

### Frontend (Mobile Client)
* **Expo (`~52.0.37`) / React Native (`0.76.7`)**: Cross-platform native mobile framework
* **Socket.IO Client (`4.8.1`)**: Real-time WebSocket connection to server (`SocketContext`)
* **Axios (`1.7.9`)**: Promise-based HTTP client with `AsyncStorage` token interceptors
* **React Navigation (`^7.x`)**: Native stack screen transitions (`AppNavigator`)
* **React Native Safe Area Context (`5.0.0`)**: Dynamic padding handling for system navigation bars and status bars
* **Expo Image Picker (`~16.0.6`)**: Native system camera and photo library access

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
