import React, { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Layout from './Layout';
import ManagerLogin from './pages/ManagerLogin';
import InitiatorPortal from './pages/InitiatorPortal';
import NewRequest from './pages/NewRequest';
import RequestDetails from './pages/RequestDetails';
import LogisticsPortal from './pages/LogisticsPortal';

import { auth, db } from './firebase';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

function getInitials(name = '', email = '') {
  const trimmed = name.trim();
  if (trimmed) {
    const parts = trimmed.split(/\s+/).slice(0, 2);
    return parts.map((p) => p[0]?.toUpperCase() || '').join('');
  }
  return email.slice(0, 2).toUpperCase();
}

function roleLabel(role) {
  switch (role) {
    case 'manager':
      return 'Manager';
    case 'logistics':
      return 'Logistics';
    case 'initiator':
      return 'Initiator';
    default:
      return 'User';
  }
}

function AppContent() {
  const [authReady, setAuthReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [userProfile, setUserProfile] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoginError('');

      if (!firebaseUser) {
        setUserProfile(null);
        setAuthReady(true);
        return;
      }

      try {
        const userRef = doc(db, 'users', firebaseUser.email);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
          await signOut(auth);
          setUserProfile(null);
          setLoginError('No role record found for this account.');
          setAuthReady(true);
          return;
        }

        const profile = userSnap.data();

        if (!profile.active) {
          await signOut(auth);
          setUserProfile(null);
          setLoginError('This account is inactive.');
          setAuthReady(true);
          return;
        }

        setUserProfile({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          name: profile.name || firebaseUser.email,
          role: profile.role,
          initials: getInitials(profile.name, firebaseUser.email),
        });
      } catch (error) {
        console.error('Error loading user profile:', error);
        setUserProfile(null);
        setLoginError('Failed to load user profile.');
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleLogin = async (email, password) => {
    setIsLoading(true);
    setLoginError('');

    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      console.error('Login failed:', error);

      switch (error.code) {
        case 'auth/invalid-email':
          setLoginError('Invalid email format.');
          break;
        case 'auth/invalid-credential':
        case 'auth/user-not-found':
        case 'auth/wrong-password':
          setLoginError('Invalid email or password.');
          break;
        case 'auth/too-many-requests':
          setLoginError('Too many attempts. Please try again later.');
          break;
        default:
          setLoginError('Login failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoginError('');
    await signOut(auth);
  };

  const navUser = useMemo(() => {
    if (!userProfile) return null;
    return {
      name: userProfile.name,
      role: roleLabel(userProfile.role),
      initials: userProfile.initials,
    };
  }, [userProfile]);

  if (!authReady) {
    return (
      <Layout
        currentScreen="loading"
        setCurrentScreen={() => {}}
        user={null}
        onLogout={handleLogout}
      >
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="bg-white border border-gray-200 rounded-2xl px-6 py-5 shadow-sm text-gray-600 font-medium">
            Loading system...
          </div>
        </div>
      </Layout>
    );
  }

  if (!userProfile) {
    return (
      <Layout
        currentScreen="login"
        setCurrentScreen={() => {}}
        user={null}
        onLogout={handleLogout}
      >
        <ManagerLogin
          onLogin={handleLogin}
          error={loginError}
          isLoading={isLoading}
        />
      </Layout>
    );
  }

  return (
    <Layout
      currentScreen={userProfile.role}
      setCurrentScreen={() => {}}
      user={navUser}
      onLogout={handleLogout}
    >
      <Routes>
        {userProfile.role === 'initiator' && (
          <>
            <Route path="/" element={<Navigate to="/initiator" replace />} />
            <Route path="/initiator" element={<InitiatorPortal />} />
            <Route path="/initiator/new" element={<NewRequest />} />
            <Route path="/initiator/request/:id" element={<RequestDetails />} />
            <Route path="*" element={<Navigate to="/initiator" replace />} />
          </>
        )}

        {(userProfile.role === 'logistics' || userProfile.role === 'manager') && (
          <>
            <Route path="/" element={<Navigate to="/logistics" replace />} />
            <Route path="/logistics" element={<LogisticsPortal />} />
            <Route path="*" element={<Navigate to="/logistics" replace />} />
          </>
        )}

        {!['initiator', 'logistics', 'manager'].includes(userProfile.role) && (
          <Route
            path="*"
            element={
              <div className="flex-1 flex items-center justify-center p-6">
                <div className="bg-white border border-red-200 rounded-2xl px-6 py-5 shadow-sm text-red-600 font-medium">
                  Unauthorized role: {String(userProfile.role)}
                </div>
              </div>
            }
          />
        )}
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}