import { useEffect, useState } from 'react';
import { initializeApp } from 'firebase/app';
import { 
    getAuth, 
    onAuthStateChanged, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut 
} from 'firebase/auth';
import { 
    getFirestore
} from 'firebase/firestore'; // Import firestore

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

// main app
const App = () => {
    const [user, setUser] = useState(null);
    const [auth, setAuth] = useState(null);
    const [db, setDb] = useState(null); 
    const [isLoading, setIsLoading] = useState(true);
    const [view, setView] = useState('gameTracker');
    const [snackbar, setSnackbar] = useState('');

    // Use single helper function for snackbar
    const handleShowSnackbar = (message) => {
        setSnackbar(message);
        setTimeout(() => setSnackbar(''), 3000);
    };

    useEffect(() => {
        try {
            const app = initializeApp(firebaseConfig);
            const authInstance = getAuth(app);
            const dbInstance = getFirestore(app); 
            setAuth(authInstance);
            setDb(dbInstance); 

            const unsubscribe = onAuthStateChanged(authInstance, (currentUser) => {
                setUser(currentUser);
                if (currentUser) {
                    // If user logs in, send to tracker
                    if (view === 'login' || view === 'register') {
                        setView('gameTracker'); 
                    }
                } else {
                    // If user logs out, only force to login if they were on a protected page
                    if (view === 'settings') {
                        setView('login'); 
                    }
                }
                setIsLoading(false);
            });

            return () => unsubscribe();
        } catch (error) {
            console.error("Firebase initialization failed:", error);
            setIsLoading(false); 
        }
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

    // This function handles all page routing
    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="text-white text-4xl neon-glow">Loading...</div>
            );
        }
        
        // This container holds main card content
        const MainCardContainer = ({ children }) => (
            <div className="container max-w-lg p-8 rounded-2xl border-4 border-[#00FFFF] shadow-[0_0_20px_#00FFFF] flex flex-col items-center space-y-8 bg-black bg-opacity-70 text-[#00FFFF] backdrop-blur-sm">
                {children}
            </div>
        );

        // The switch controls what component to show.
        // Public routes ('gameTracker', 'modules') are rendered regardless of 'user'.
        // Protected routes ('settings') check 'user' first.
        switch (view) {
            case 'gameTracker':
                return <GameTracker 
                            user={user} // Pass user (can be null)
                            auth={auth} 
                            onLogout={handleLogout} 
                            setView={setView} 
                            showSnackbar={handleShowSnackbar}
                            API_BASE_URL={API_BASE_URL}
                            HTTP_API_BASE_URL={HTTP_API_BASE_URL}
                       />;
            case 'modules':
                return <SelfHelpModules 
                            setView={setView} 
                            db={db} 
                       />;
            case 'settings':
                if (user) {
                    return <AccountSettingsPage
                                user={user}
                                auth={auth}
                                setView={setView}
                                showSnackbar={handleShowSnackbar}
                           />;
                } else {
                    // User is not logged in, show Login page instead
                    handleShowSnackbar("You must be logged in to access settings.");
                    return (
                        <MainCardContainer>
                            <LoginPage 
                                onLogin={handleLogin} 
                                onSwitchToRegister={() => setView('register')} 
                                setSnackbar={handleShowSnackbar}
                                isLoading={isLoading}
                            />
                        </MainCardContainer>
                    );
                }
            
            case 'login':
                if (user) {
                    // User is already logged in, redirect to tracker
                    setView('gameTracker');
                    return null; // Render nothing while state updates
                }
                return (
                    <MainCardContainer>
                        <LoginPage 
                            onLogin={handleLogin} 
                            onSwitchToRegister={() => setView('register')} 
                            setSnackbar={handleShowSnackbar}
                            isLoading={isLoading}
                        />
                    </MainCardContainer>
                );

            case 'register':
                if (user) {
                    // User is already logged in, redirect to tracker
                    setView('gameTracker');
                    return null; // Render nothing while state updates
                }
                return (
                    <MainCardContainer>
                        <RegisterPage 
                            onRegister={handleRegister} 
                            onSwitchToLogin={() => setView('login')} 
                            setSnackbar={handleShowSnackbar}
                            isLoading={isLoading}
                        />
                    </MainCardContainer>
                );

            default:
                // Safe default, send to gameTracker
                setView('gameTracker');
                return null;
        }
    };

    return (
        <div className="relative min-h-screen p-4 bg-black bg-cover bg-center" style={{ backgroundImage: "url('https://cs7.pikabu.ru/post_img/big/2019/06/20/10/1561047489125728173.jpg')" }}>
            
            <div className="flex items-center justify-center min-h-screen">
                {renderContent()}
            </div>

            <div className={`snack-bar ${snackbar ? 'show' : ''}`}>
                {snackbar}
            </div>
        </div>
    );
};

export default App;