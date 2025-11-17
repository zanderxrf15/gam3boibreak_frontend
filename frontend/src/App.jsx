import { useEffect, useState } from 'react';
import { initializeApp } from 'firebase/app';
import { 
    getAuth, 
    onAuthStateChanged, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut 
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';

// Import pages and components
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import GameTracker from './pages/GameTracker.jsx';
import SelfHelpModules from './pages/SelfHelpModules.jsx';
import AccountSettingsPage from './pages/AccountSettingsPage.jsx';

const firebaseConfig = {
  apiKey: "AIzaSyBwv0fOUHtn3jBYYsYDflOUp_j3vBhXzYo",
  authDomain: "game-dev-74096.firebaseapp.com",
  projectId: "game-dev-74096",
  storageBucket: "game-dev-74096.appspot.com",
  messagingSenderId: "466799936084",
  appId: "1:466799936084:web:21ac1691899e245697a3c1"
};

// app config
const API_BASE_URL = "ws://localhost:8080";
const HTTP_API_BASE_URL = "http://localhost:8080";
// This is required by your SelfHelpModules component
const APP_ID = "game-dev-74096";

// This wraps all pages to keep the background and snackbar consistent
const AppLayout = ({ snackbar, children }) => (
    <div className="relative min-h-screen p-4 bg-black bg-cover bg-center" style={{ backgroundImage: "url('https://cs7.pikabu.ru/post_img/big/2019/06/20/10/1561047489125728173.jpg')" }}>
        <div className="flex items-center justify-center min-h-screen">
            {children}
        </div>
        <div className={`snack-bar ${snackbar ? 'show' : ''}`}>
            {snackbar}
        </div>
    </div>
);

// Protects routes that require a user to be logged in
const ProtectedRoute = ({ user, children, onAuthFail }) => {
    if (!user) {
        onAuthFail(); // Show "you must be logged in" message
        return <Navigate to="/login" replace />;
    }
    return children;
};

// Protects routes that a logged-in user shouldn't see (like /login)
const PublicRoute = ({ user, children }) => {
    if (user) {
        return <Navigate to="/" replace />; // Send logged-in users to home
    }
    return children;
};

// --- Main App ---
const App = () => {
    const [user, setUser] = useState(null);
    const [auth, setAuth] = useState(null);
    const [db, setDb] = useState(null); 
    const [isLoading, setIsLoading] = useState(true);
    const [snackbar, setSnackbar] = useState('');

    const handleShowSnackbar = (message) => {
        setSnackbar(message);
        setTimeout(() => setSnackbar(''), 3000);
    };

    useEffect(() => {
        const app = initializeApp(firebaseConfig);
        const authInstance = getAuth(app);
        const dbInstance = getFirestore(app);
        setAuth(authInstance);
        setDb(dbInstance);

        const unsubscribe = onAuthStateChanged(authInstance, (currentUser) => {
            setUser(currentUser);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, []); 

    const handleLogin = (email, password) => {
        return signInWithEmailAndPassword(auth, email, password);
    };

    const handleRegister = (email, password) => {
        return createUserWithEmailAndPassword(auth, email, password);
    };

    const handleLogout = () => {
        signOut(auth).catch(error => console.error("Logout failed:", error));
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-black text-white text-4xl neon-glow">
                Loading...
            </div>
        );
    }

    // New component to wrap Login/Register pages in the cyber-punk box
    const AuthContainer = () => (
        <div className="container max-w-lg p-8 rounded-2xl border-4 border-[#00FFFF] shadow-[0_0_20px_#00FFFF] flex flex-col items-center space-y-8 bg-black bg-opacity-70 text-[#00FFFF] backdrop-blur-sm">
            <Outlet /> {/* This renders the nested Route (Login or Register) */}
        </div>
    );

    return (
        <BrowserRouter>
            <AppLayout snackbar={snackbar}>
                <Routes>
                    {/* --- Public Routes (visible to all) --- */}
                    <Route 
                        path="/" 
                        element={
                            <GameTracker 
                                user={user} 
                                auth={auth} 
                                onLogout={handleLogout} 
                                showSnackbar={handleShowSnackbar}
                                API_BASE_URL={API_BASE_URL}
                                HTTP_API_BASE_URL={HTTP_API_BASE_URL}
                            />
                        } 
                    />
                    <Route 
                        path="/modules" 
                        element={<SelfHelpModules db={db} APP_ID={APP_ID}/>} 
                    />

                    {/* --- Auth Routes (only for logged-out users) --- */}
                    <Route element={<PublicRoute user={user}><AuthContainer /></PublicRoute>}>
                        <Route 
                            path="/login" 
                            element={
                                <LoginPage 
                                    onLogin={handleLogin} 
                                    setSnackbar={handleShowSnackbar}
                                    isLoading={isLoading}
                                    // 'onSwitchToRegister' prop is removed
                                />
                            } 
                        />
                        <Route 
                            path="/register" 
                            element={
                                <RegisterPage 
                                    onRegister={handleRegister} 
                                    setSnackbar={handleShowSnackbar}
                                    isLoading={isLoading}
                                />
                            } 
                        />
                    </Route>

                    {/* --- Protected Route (only for logged-in users) --- */}
                    <Route 
                        path="/settings" 
                        element={
                            <ProtectedRoute user={user} onAuthFail={() => handleShowSnackbar("You must be logged in to access settings.")}>
                                <AccountSettingsPage
                                    user={user}
                                    auth={auth}
                                    showSnackbar={handleShowSnackbar}
                                    // 'setView' prop is removed
                                />
                            </ProtectedRoute>
                        } 
                    />
                </Routes>
            </AppLayout>
        </BrowserRouter>
    );
};

export default App;