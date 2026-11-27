# Notes Taking App

This is a full-stack mobile notes app I built using React Native (Expo) for the frontend and Java Spring Boot with MongoDB for the backend.

The main goal was to organize notes by categories, keep user accounts separate using JWT authentication, and store notes locally on the device with `AsyncStorage` so the app opens fast and works even if the network is slow or offline.

## Tech Stack

- **Frontend:** React Native, Expo, TypeScript, React Navigation, AsyncStorage, Picker
- **Backend:** Java 17, Spring Boot, Spring Security (JWT + BCrypt), Spring Data MongoDB
- **Database:** MongoDB Atlas

## Project Structure

```
notes-taking-app/
├── backend/       # Spring Boot REST API
└── frontend/      # React Native (Expo) mobile app
```

## Screens in the App

1. **Login Screen** - Email and password login form with password visibility toggle.
2. **Signup Screen** - Account registration that validates inputs and creates three default folders (Personal, Academic, Work).
3. **Home Screen** - Shows a summary card with total categories and notes, plus a 2-column grid of category cards. Long-pressing a category lets you delete it.
4. **Category Screen** - Displays all notes belonging to the selected category in a 2-column layout, along with a search bar to filter notes by title or text.
5. **Notes Screen** - Full view of a single note showing its category tag and last updated time, with options to edit or delete.
6. **Add Category Screen** - Form to create a new category with a custom color tag.
7. **Add Notes Screen** - Form with title, category dropdown picker, and multiline content input.

## Local Storage & Sync

Instead of making screens wait on raw API calls every time, all screens read directly from `DataContext`, which loads `auth_token`, `auth_user`, `cached_categories`, and `cached_notes` from `AsyncStorage`.

When a user creates, edits, or deletes a note or category:
1. Local state and `AsyncStorage` update right away.
2. The request is sent to the Spring Boot backend in the background.
3. Once the server responds, the local cache updates with the saved MongoDB ID and timestamp.

## Backend Database & APIs

The MongoDB database uses three collections:
- `users` (`id`, `name`, `email`, `passwordHash`, `createdAt`)
- `categories` (`id`, `userId`, `name`, `color`, `createdAt`)
- `notes` (`id`, `userId`, `categoryId`, `title`, `content`, `createdAt`, `updatedAt`)

Every `/api/categories` and `/api/notes` endpoint checks the JWT token through `JwtAuthenticationFilter` and filters queries by the logged-in user's ID.

### Endpoints

- `GET /api/health` - Server health check
- `POST /api/auth/signup` - Register a new user and return JWT
- `POST /api/auth/login` - Authenticate user and return JWT
- `GET /api/categories` - Get all categories for the logged-in user
- `POST /api/categories` - Create a new category
- `DELETE /api/categories/{id}` - Delete a category and its notes
- `GET /api/notes` - Get all notes (supports optional `?categoryId=`)
- `POST /api/notes` - Create a new note
- `PUT /api/notes/{id}` - Update an existing note
- `DELETE /api/notes/{id}` - Delete a note

## How to Run

### 1. Backend

1. Copy `backend/.env.example` to `backend/.env` and add your MongoDB URI and JWT secret.
2. Start the Spring Boot server:
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

To build a runnable JAR:
```powershell
cd backend
./mvnw clean package -DskipTests
java -jar target/notes-backend-0.0.1-SNAPSHOT.jar
```

### 2. Frontend

1. Copy `frontend/.env.example` to `frontend/.env` and set `EXPO_PUBLIC_API_URL` to your backend URL (e.g. `http://10.0.2.2:8080/api` for Android emulator or your hosted Render URL).
2. Install packages and start Expo:
```powershell
cd frontend
npm install
npx expo start
```

### 3. Build Android Release APK

```powershell
cd frontend
npx expo prebuild --platform android
cd android
.\gradlew.bat assembleRelease
```

The generated APK is saved at `frontend/android/app/build/outputs/apk/release/app-release.apk`.
