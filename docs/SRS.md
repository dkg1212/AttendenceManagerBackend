# Software Requirements Specification (SRS)

Project Title: QR-Based Smart Attendance System

Prepared By: Anirban Saha (CSB22035), Dimpal Gogoi (CSB22015)

## 1. Introduction

### 1.1 Purpose
The purpose of this project is to develop a secure and reliable attendance management system specifically designed for university environments. The system prevents proxy attendance and fraudulent check-ins by leveraging dynamic QR codes, device binding, and geolocation verification. It ensures accurate, tamper-proof attendance records stored in a secure cloud database, providing convenience for students, teachers, and administrators.

### 1.2 Scope
The Secure QR-Based Attendance Management System will:
- Allow teachers to create a session and generate a unique, dynamic QR code for each class.
- Allow students to mark attendance by scanning the QR code using a registered device.
- Enforce a one-device-per-student policy for authentication (device binding).
- Restrict attendance marking to students present within the predefined classroom location.
- Maintain attendance records securely in MongoDB.
- Provide an administrative dashboard to monitor statistics and generate detailed reports.

The system is cross-platform, supports scalability, and works in real time under university constraints.

### 1.3 Definitions
- Dynamic QR: A time-limited QR code that expires in 15–30 seconds after generation.
- Device Binding: Process of registering a student’s mobile device once; attendance can be logged only from that device.
- Geolocation Restriction: Attendance is recognized only if the student’s device is physically within the prescribed GPS radius set for the class.

## 2. Overall Description

### 2.1 User Classes and Characteristics
- Student: Logs into the application, scans QR code, and marks attendance.
- Teacher: Creates sessions, generates QR codes, and reviews session-level attendance, generate reports.
- Admin: Manages user accounts, courses, and generates consolidated attendance reports.

### 2.2 System Features
- Mobile application built using React Native (cross-platform).
- Authentication via university GSuite (Google OAuth).
- Unique device registration during first login (deviceId bound to account).
- Teacher-generated QR code per session with expiry timer.
- Backend validation of student’s device ID, session validity, and location correctness.
- Secure storage of attendance logs in MongoDB Atlas.
- Web-based admin dashboard for monitoring and reporting.

### 2.3 Constraints
- Internet connectivity is mandatory.
- Mobile location services (GPS) must be enabled.
- System restricts one device per student.
- Backend and database will be cloud-hosted for scalability.

## 3. Functional Requirements

### 3.1 Authentication & Device Binding
- The student logs in using Google OAuth (GSuite).
- The system captures unique device ID (DeviceInfo.getUniqueId()).
- On subsequent logins, only the registered device is permitted.

### 3.2 Teacher Session & QR Generation
- Teacher creates a course session via the app.
- Backend generates a session ID with dynamic QR code (encrypted, short-lived).
- QR code displayed on teacher’s screen for students to scan.

### 3.3 Student Attendance Marking
- Student scans QR using the app.
- App sends the following details to backend:
  - Session ID (from QR)
  - Student ID
  - Device ID
  - GPS coordinates
- Backend verifies:
  - Device ID matches registered device.
  - Session QR is valid and unexpired.
  - Student location is within defined radius.
- If all checks pass, attendance record is stored.

### 3.4 Geolocation Restriction
- Admin/teacher sets valid GPS coordinates with a radius (e.g., 50m).
- Attendance is approved only when student location falls inside this area.

### 3.5 Reporting
- Teachers can view session attendance lists, generate reports.
- Admin dashboard provides:
  - Student-wise, course-wise, and date-wise attendance.
  - Monthly and semester percentage reports.
  - Export capability (CSV/PDF).

## 4. Non-Functional Requirements

### 4.1 Performance
- Attendance validation must respond in under 2 seconds.
- System should support 500+ concurrent scans per class session.

### 4.2 Security
- Authentication through OAuth (Google Sign-In).
- Attendance validation secured with JWT tokens.
- Data transmission over HTTPS.
- Device binding ensures single-user single-device policy.
- Dynamic QR prevents reuse or forgery.

### 4.3 Reliability
- MongoDB cluster with replication for high availability.
- QR codes automatically expire once invalidated.

### 4.4 Usability
- Student app must be simple, with focus on quick attendance marking.
- Teachers get minimal-click attendance summary.
- Admin dashboard provides intuitive report generation and exports.

## 5. System Architecture and Technology
- Frontend: React Native (APK, IPA distribution).
- Backend: Node.js with Express (REST API).
- Database: MongoDB Atlas (Cloud NoSQL).
- Authentication: Google OAuth2 via GSuite.
- Device Binding: react-native-device-info.
- QR Codes: qrcode (Node.js) + react-native-qrcode-scanner.
- Geolocation: react-native-geolocation-service.
