import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User as AppUser } from '../types'; // Renamed to avoid conflict
import { USERS } from '../constants';
import { auth } from '../firebase';
// Fix: Replaced Firebase v9 modular imports with v8 namespaced API imports.
import firebase from 'firebase/app';
import 'firebase/auth';

interface IAuthContext {
  user: AppUser | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean;
}

const AuthContext = createContext<IAuthContext | undefined>(undefined);

// Helper to map firebase user to our internal user structure with roles
// Fix: Updated Firebase user type to `firebase.User` and added a null check for compatibility with the v8 API.
const mapFirebaseUserToAppUser = (firebaseUser: firebase.User | null): AppUser | null => {
  if (!firebaseUser || !firebaseUser.email) return null;
  
  const appUserInfo = USERS.find(u => u.email.toLowerCase() === firebaseUser.email!.toLowerCase());
  
  if (appUserInfo) {
    return {
      username: appUserInfo.username,
      role: appUserInfo.role,
    };
  }
  return null;
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // onAuthStateChanged returns an unsubscribe function
    // Fix: Use Firebase v8 namespaced API for `onAuthStateChanged`.
    const unsubscribe = auth.onAuthStateChanged((firebaseUser) => {
      if (firebaseUser) {
        // User is signed in.
        const appUser = mapFirebaseUserToAppUser(firebaseUser);
        setUser(appUser);
      } else {
        // User is signed out.
        setUser(null);
      }
      setLoading(false); // Finished loading auth state
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    // Fix: Use Firebase v8 namespaced API for `signInWithEmailAndPassword`.
    const userCredential = await auth.signInWithEmailAndPassword(email, password);
    const appUser = mapFirebaseUserToAppUser(userCredential.user);

    if (appUser) {
      setUser(appUser);
    } else {
      // Fix: Use Firebase v8 namespaced API for `signOut`.
      await auth.signOut(); // Sign out if user has no role mapping
      throw new Error('Utente non autorizzato in questa applicazione.');
    }
  };

  const logout = () => {
    // Fix: Use Firebase v8 namespaced API for `signOut`.
    auth.signOut().then(() => {
      setUser(null);
      navigate('/login');
    });
  };

  const isAuthenticated = !!user;
  
  if (loading) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="text-center">
                <p className="text-lg text-gray-600">Caricamento...</p>
            </div>
        </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};