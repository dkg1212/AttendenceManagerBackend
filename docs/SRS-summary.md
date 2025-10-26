# QR-Based Smart Attendance System — SRS Summary

This summary distills the key functional and non-functional requirements, scope, stakeholders, and acceptance criteria for implementation and testing.

## Scope and Goals
- Prevent proxy/fraudulent attendance using dynamic QR, device binding, and geo-fencing.
- Provide fast, reliable, real-time attendance with secure storage and reporting.

## Stakeholders and User Roles
- Students: Scan QR to mark attendance from a registered device within the class geofence.
- Teachers: Create sessions, show expiring QR, view session-level attendance, export reports.
- Admins: Manage users/courses, access consolidated and filtered reports.

## Functional Requirements (FR)
1) Authentication & Device Binding
- Login via Google OAuth (GSuite domain-restricted).
- Capture and bind unique deviceId on first login; reject other devices subsequently.
- Token-based session management (JWT) for app-backend API calls.

2) Session Creation & Dynamic QR
- Teacher creates session tied to course, time window, and geofence radius.
- Backend issues short-lived QR payload (e.g., 15–30s) with signed/encrypted session token.
- Teacher app displays a continuously refreshing QR (rolling expiry) during the active window.

3) Attendance Submission
- Student app reads QR and submits: sessionId, studentId, deviceId, GPS(lat,lng,accuracy), timestamp.
- Backend validates: device binding, QR validity/expiry, geo-radius containment, duplicates.
- On success, persist record with audit fields; idempotent handling if resent within window.

4) Geolocation Restriction
- Admin/teacher sets GPS center and radius (e.g., 50m); precision and spoofing considered.
- Attendance accepted only if coordinates within radius and accuracy threshold (e.g., <25m).

5) Reporting
- Teacher views session roster, present/absent list, and exports CSV/PDF.
- Admin views student-wise, course-wise, date-wise, monthly/semester aggregates; exports.

## Non-Functional Requirements (NFR)
- Performance: <2s validation; sustain 500+ concurrent scans per session.
- Security: OAuth, JWT, HTTPS, signed QR payloads, device binding, server-side replay prevention.
- Reliability: MongoDB Atlas with replication; QR tokens expire/rotate; resilient to retries.
- Usability: Minimal steps for students/teachers; clear dashboards and export flows.

## Data Model (initial sketch)
- users: { _id, role[student|teacher|admin], name, email, deviceId, createdAt }
- courses: { _id, code, name, teacherId, roster[studentIds], createdAt }
- sessions: { _id, courseId, startsAt, endsAt, geo: {lat,lng,radiusM}, qrTTLsec, status, createdBy }
- attendance: { _id, sessionId, studentId, deviceId, location:{lat,lng,accuracy}, timestamp, result[accepted|rejected], reason }

## API Surface (draft)
- Auth
  - GET /auth/google/start, GET /auth/google/callback
  - GET /auth/me (returns user + device binding status)
  - POST /auth/device/bind { deviceId }

- Teacher
  - POST /courses
  - POST /sessions { courseId, startsAt, endsAt, geo:{lat,lng,radiusM}, qrTTLsec }
  - GET /sessions/:id/qr (short-lived tokenized QR payload)
  - GET /sessions/:id/attendance
  - GET /sessions/:id/report.csv

- Student
  - POST /attendance/mark { sessionId, deviceId, lat, lng, accuracy }

- Admin/Reports
  - GET /reports/student/:studentId
  - GET /reports/course/:courseId
  - GET /reports/summary?from&to

## Validation and Edge Cases
- Duplicate scans: idempotent by (sessionId, studentId); return 200 with same result.
- Expired QR: reject with 410 Gone; client refreshes QR.
- Off-geo or low accuracy: reject with 400 + reason.
- Wrong device: 403 Forbidden; include support path to rebind via admin.
- Clock skew: server time authoritative; client timestamps advisory.
- Network failures: client retries with exponential backoff; server must be idempotent.

## Acceptance Criteria (examples)
- Given a valid QR and in-geo device-bound student, attendance POST returns 201 in <2s.
- Given an expired QR, the API returns 410 and logs an audit event.
- Given a second POST for same (session, student), API returns 200 and does not duplicate rows.
- Given out-of-geo coordinates, API returns 400 with reason="geo_out_of_bounds".

## Tech Notes
- Use JWT with short TTL for QR token, signed with server secret; include sessionId and nonce.
- Cache session tokens (e.g., Redis) to enforce single-use or short rolling windows.
- Use 2dsphere index for geo checks if needed, else haversine calc on server.
- Queue or bulk write patterns for peak load; add rate-limiting per IP/user.
- Monitor with metrics (p95 latency, error rates) and logs with requestIds.
