# Clinic Appointment System

A simple clinic appointment management application with Node.js backend and Angular frontend, using SQLite database for data persistence and JWT authentication.

## Project Structure

```
Clinic/
├── backend/
│   ├── package.json
│   ├── server.js
│   ├── config.json (credentials configuration)
│   └── clinic.db (created automatically)
└── frontend/
    ├── package.json
    ├── angular.json
    ├── tsconfig.json
    ├── tsconfig.app.json
    └── src/
        ├── index.html
        ├── main.ts
        ├── styles.css
        └── app/
            ├── app.module.ts
            ├── app.component.ts
            ├── app.component.html
            ├── app.component.css
            ├── appointment.service.ts
            ├── auth.service.ts
            ├── auth.guard.ts
            └── login/
                ├── login.component.ts
                ├── login.component.html
                ├── login.component.css
```

## Authentication

The application now requires authentication to access the appointment system:

### Default Credentials
- **Username:** `admin`
- **Password:** `clinic123`

### Configuration File
Credentials are stored in `backend/config.json`:
```json
{
  "credentials": {
    "username": "admin",
    "password": "clinic123"
  },
  "jwtSecret": "clinic-jwt-secret-key-2024"
}
```

**To change credentials:** Simply edit the `config.json` file and restart the backend server.

## Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the server:
   ```bash
   npm start
   ```
   
   The server will run on `http://localhost:3000` and automatically create a `clinic.db` SQLite database file.

## Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Angular development server:
   ```bash
   npm start
   ```
   
   The application will be available at `http://localhost:4200`

## Database

The application uses SQLite for data persistence:
- **Database file:** `clinic.db` (created automatically in the backend directory)
- **Table:** `appointments` with columns: `id`, `patientName`, `doctorName`, `date`, `time`, `createdAt`
- **Auto-creation:** The database and table are created automatically when the server starts
- **No setup required:** SQLite is embedded, no separate database server needed

## API Endpoints

### Authentication
- **POST** `http://localhost:3000/api/login` - Login with username and password
  ```json
  {
    "username": "admin",
    "password": "clinic123"
  }
  ```

### Protected Endpoints (Require JWT Token)
- **GET** `http://localhost:3000/api/appointments` - Get all appointments
- **POST** `http://localhost:3000/api/appointments` - Add new appointment
- **DELETE** `http://localhost:3000/api/appointments/:id` - Delete appointment

## Example API Requests

### Login
```bash
curl -X POST http://localhost:3000/api/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "clinic123"}'
```

### Get Appointments (with token)
```bash
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:3000/api/appointments
```

## Running the Application

1. **Start the backend first:**
   ```bash
   cd backend
   npm install
   npm start
   ```
   - This will create `clinic.db` automatically
   - You'll see "Connected to SQLite database" and "Appointments table ready" messages
   - Default credentials will be displayed in the console

2. **Start the frontend in a new terminal:**
   ```bash
   cd frontend
   npm install
   npm start
   ```

3. **Open your browser and navigate to:**
   ```
   http://localhost:4200
   ```

4. **Login with default credentials:**
   - Username: `admin`
   - Password: `clinic123`

## Features

- **Secure Authentication:** JWT-based login system
- **Protected Routes:** All appointment operations require authentication
- **Add new appointments** with patient name, doctor name, date, and time
- **View all appointments** in a clean, organized list (sorted by date/time)
- **Delete appointments** with confirmation
- **User session management** with automatic logout on token expiration
- **Simple, responsive UI** with basic styling
- **Real-time updates** between frontend and backend
- **SQLite database persistence** - data survives server restarts
- **Automatic database and table creation**
- **Configurable credentials** - easily change username/password

## Technologies Used

### Backend
- Node.js
- Express.js
- SQLite3 (embedded database)
- JWT (JSON Web Tokens) for authentication
- CORS middleware

### Frontend
- Angular 16
- Angular Router for navigation
- Angular Forms
- Angular HttpClient
- JWT token management
- Route guards for protection
- TypeScript
- CSS3

## Database Schema

```sql
CREATE TABLE appointments (
  id TEXT PRIMARY KEY,
  patientName TEXT NOT NULL,
  doctorName TEXT NOT NULL,
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  createdAt TEXT NOT NULL
);
```

## Security Notes

- JWT tokens expire after 24 hours
- All API endpoints (except login) are protected
- Credentials are stored in a separate configuration file
- Tokens are stored in localStorage (consider HttpOnly cookies for production)
- Passwords are stored in plain text (consider hashing for production)

## Changing Credentials

1. Edit `backend/config.json`:
   ```json
   {
     "credentials": {
       "username": "your-username",
       "password": "your-new-password"
     },
     "jwtSecret": "your-secret-key"
   }
   ```

2. Restart the backend server:
   ```bash
   npm start
   ```

## Notes

- **SQLite database** (`clinic.db`) is created automatically in backend directory
- **Authentication required** for all appointment operations
- **JWT tokens** expire after 24 hours for security
- The application uses basic HTML and minimal CSS for simplicity
- All data is stored in the SQLite database and persists between server restarts
- Database is automatically backed up when you copy the `clinic.db` file
- No separate database server installation needed - SQLite is embedded
- **Configuration file** allows easy credential changes without code modification
