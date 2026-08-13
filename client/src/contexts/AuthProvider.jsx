import { createContext, useContext, useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  updateProfile,
} from 'firebase/auth';
import auth from '../firebase/firebase.config';
import { upsertUser, checkUserRole } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const googleProvider = new GoogleAuthProvider();

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [dbUser, setDbUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  // Sign in with Google
  const signInWithGoogle = async () => {
    setLoading(true);
    const result = await signInWithPopup(auth, googleProvider);
    await upsertUser({
      email: result.user.email,
      displayName: result.user.displayName,
      photoURL: result.user.photoURL || '',
    });
    // Trigger re-fetch of db user
    if (result.user.email) {
      const res = await checkUserRole(result.user.email);
      if (res.data.exists) setDbUser(res.data.user);
    }
    return result;
  };

  // Register with email/password
  const registerWithEmail = async (email, password, name) => {
    setLoading(true);
    const result = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(result.user, { displayName: name });
    await upsertUser({
      email: result.user.email,
      displayName: name,
      photoURL: '',
    });
    if (result.user.email) {
      const res = await checkUserRole(result.user.email);
      if (res.data.exists) setDbUser(res.data.user);
    }
    return result;
  };

  // Login with email/password
  const loginWithEmail = async (email, password) => {
    setLoading(true);
    return signInWithEmailAndPassword(auth, email, password);
  };

  // Logout
  const logout = async () => {
    setLoading(true);
    setIsAdmin(false);
    setDbUser(null);
    return signOut(auth);
  };

  // Listen for auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser?.email) {
        try {
          const res = await checkUserRole(currentUser.email);
          if (res.data.exists) {
            setIsAdmin(res.data.role === 'admin');
            setDbUser(res.data.user);
          }
        } catch {
          setIsAdmin(false);
          setDbUser(null);
        }
      } else {
        setIsAdmin(false);
        setDbUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const value = {
    user,
    dbUser,
    setDbUser,
    isAdmin,
    loading,
    signInWithGoogle,
    registerWithEmail,
    loginWithEmail,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
