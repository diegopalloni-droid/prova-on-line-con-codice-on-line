<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# CGS Sementi - Data Analysis App

An application for a manager to analyze Excel files uploaded by warehouse and sales force teams. It provides a dashboard to compare 'tot' columns from different files.

## Run Locally

**Prerequisites:** Node.js

1.  Install dependencies:
    `npm install`
2.  Create a `.env.local` file in the root of the project to connect to your Firebase backend.
    ```
    # Find these values in your Firebase project settings > General
    VITE_FIREBASE_API_KEY="your_api_key"
    VITE_FIREBASE_AUTH_DOMAIN="your_auth_domain"
    VITE_FIREBASE_PROJECT_ID="your_project_id"
    VITE_FIREBASE_STORAGE_BUCKET="your_storage_bucket"
    VITE_FIREBASE_MESSAGING_SENDER_ID="your_messaging_sender_id"
    VITE_FIREBASE_APP_ID="your_app_id"
    ```
3.  Run the app:
    `npm run dev`

## Deploying the App

This application is designed to be deployed on **Vercel** with a **Firebase** backend.

### Deploying Frontend with Vercel

1.  Push your code to a GitHub, GitLab, or Bitbucket repository.
2.  Go to [vercel.com](https://vercel.com/) and sign up with your Git provider account.
3.  Click "Add New..." -> "Project".
4.  Import your repository.
5.  Vercel will automatically detect that you are using Vite and configure the build settings correctly.
    *   **Build Command:** `npm run build`
    *   **Output Directory:** `dist`
6.  **Connect to Firebase Backend**:
    *   Go to your project's "Settings" -> "Environment Variables" on Vercel.
    *   Add all the `VITE_FIREBASE_*` variables from your `.env.local` file (e.g., `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, etc.).
7.  Click "Deploy". Your app will be live!

### Setting up the Firebase Backend

This app uses Firebase for backend services like Authentication.

1.  Go to the [Firebase Console](https://console.firebase.google.com/) and create a new project.
2.  Go to the **Authentication** section, click "Get Started", and enable the **Email/Password** sign-in method.
3.  Create users for your team (e.g., `magazzino@cgs-sementi.it`, `responsabile@cgs-sementi.it`). The passwords you set here will be used to log in.
4.  Navigate to **Project Settings** (click the ⚙️ icon) -> **General**.
5.  Under "Your apps", click the web icon (`</>`) to register a new web app.
6.  Copy the `firebaseConfig` object values. You will use these for your environment variables in Vercel and your local `.env.local` file.
