# **App Name**: Ehsan study website

## Core Features:

- Sign Up with Email/Password: Allow users to create an account using their email address and a password.
- Log In with Email/Password: Allow users to log in to their existing account using their email address and password.
- Realtime Database User Storage: On successful sign-up, store user information (name, email, UID) in the Firebase Realtime Database under /users/{uid}.
- Input Validation: Validate user input during sign-up and login, including empty fields and password length.
- Error Handling: Provide clear and user-friendly error messages for common authentication issues (invalid email, wrong password, user not found, etc.).
- Success and Error Messages: Display success and error messages in designated boxes to provide feedback to the user.
- Redirection After Login: Redirect the user to https://ehsan.42web.io/ESW/ after successful login.

## Style Guidelines:

- Primary color: Deep blue (#3F51B5) to provide a sense of trust and security.
- Background color: Light gray (#F0F2F5), nearly white to keep a clean interface.
- Accent color: Teal (#009688), slightly offset, for interactive elements such as the login/signup buttons.
- Body and headline font: 'PT Sans', a sans-serif with a humanist feel, is to be used for both headings and body text in the application.
- Use simple and consistent icons from a library like Material Icons to represent common actions (e.g., email, password, user).
- Employ a responsive layout with a single-column design for mobile and a centered form on larger screens.
- Incorporate subtle transition animations on form elements to improve user experience. and continue with google button