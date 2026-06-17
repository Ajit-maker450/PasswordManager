# PassOP - Your Own Password Manager

PassOP is a secure and user-friendly password manager application that allows users to store, manage, and retrieve their passwords for various websites and services. Built with a modern React frontend and a robust Express.js backend powered by MongoDB, PassOP ensures your sensitive information is handled safely and efficiently.

## Features

- **Secure Password Storage**: Store passwords for multiple sites with unique usernames.
- **CRUD Operations**: Add, view, edit, and delete passwords seamlessly.
- **Password Visibility Toggle**: Show or hide passwords in the interface for privacy.
- **Copy to Clipboard**: Easily copy site URLs, usernames, or passwords with a single click.
- **Responsive Design**: Optimized for both desktop and mobile devices using Tailwind CSS.
- **Real-time Updates**: Changes are reflected immediately in the UI and persisted to the database.
- **Validation**: Ensures all fields are filled before saving passwords.

## How It Works

PassOP consists of two main components:

### Frontend (React)

- Built with React and Vite for fast development and building.
- Uses Tailwind CSS for styling and responsive design.
- Features a form for adding/editing passwords and a table for displaying saved passwords.
- Communicates with the backend via RESTful API calls using fetch.
- Includes interactive elements like password visibility toggles and copy buttons.

### Backend (Express.js + MongoDB)

- Express.js server handles API requests.
- MongoDB database stores password entries securely.
- RESTful endpoints for:
  - GET: Retrieve all passwords
  - POST: Save a new password
  - PUT: Update an existing password
  - DELETE: Remove a password
- Uses environment variables for sensitive configuration (MongoDB URI, database name).

## User Workflow

1. **Access the Application**: Open PassOP in your browser (typically at  https://password-manager-delta-seven.vercel.app after setup).
2. **Add a Password**:
   - Enter the website URL, username, and password in the form.
   - Click "Add Password" to save it to the database.
3. **View Saved Passwords**: All saved passwords are displayed in a table below the form.
4. **Manage Passwords**:
   - **Edit**: Click the edit icon to populate the form with existing data and modify.
   - **Delete**: Click the delete icon to remove a password (with confirmation).
   - **Copy**: Click the copy icon next to site, username, or password to copy to clipboard.
   - **Toggle Visibility**: Click the eye icon to show/hide passwords in the table.
5. **Security**: Passwords are stored securely in MongoDB and only displayed when toggled visible.

## Installation

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance like MongoDB Atlas)
- npm or yarn


## Usage

- Open your browser and navigate to https://password-manager-delta-seven.vercel.app.
- Start adding your passwords using the form.
- Use the table to manage your saved passwords.
- Ensure the backend server is running for full functionality.

## Technologies Used

- **Frontend**: React, Vite, Tailwind CSS
- **Backend**: Express.js, Node.js
- **Database**: MongoDB
- **Other**: UUID for unique IDs, CORS for cross-origin requests

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License.
