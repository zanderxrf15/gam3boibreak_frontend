import { useEffect, useState, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { 
    getAuth, 
    onAuthStateChanged, 
    getIdTokenResult, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut 
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyBwv0fOUHtn3jBYYsYDflOUp_j3vBhXzYo",
  authDomain: "game-dev-74096.firebaseapp.com",
  projectId: "game-dev-74096",
  storageBucket: "game-dev-74096.appspot.com",
  messagingSenderId: "466799936084",
  appId: "1:466799936084:web:21ac1691899e245697a3c1"
};

// app config
const API_BASE_URL = window.location.protocol === "https:" ? "wss://" + window.location.hostname + ":8080" : "ws://" + window.location.hostname + ":8080";
const HTTP_API_BASE_URL = window.location.protocol + "//" + window.location.hostname + ":8080";

// helpers
const showSnackbar = (message, setSnackbar) => {
    setSnackbar(message);
    setTimeout(() => setSnackbar(''), 3000);
};

// auth components
const LoginPage = ({ onLogin, onSwitchToRegister, setSnackbar, isLoading }) => {
    const emailRef = useRef(null);
    const passwordRef = useRef(null);

    const handleLogin = async (e) => {
        e.preventDefault();
        if (isLoading) return;
        try {
            await onLogin(emailRef.current.value, passwordRef.current.value);
        } catch (error) {
            showSnackbar(error.message, setSnackbar);
        }
    };

    return (
        <form onSubmit={handleLogin} className="w-full flex flex-col items-center space-y-6">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-widest uppercase text-center neon-glow mb-4">
                Login
            </h1>
            <input
                type="email"
                placeholder="Email"
                ref={emailRef}
                required
                className="w-full bg-black text-[#00FFFF] border-2 border-[#00C2FF] rounded-lg p-3 text-2xl focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-offset-black focus:ring-[#00C2FF] transition-all duration-300 text-input-glow"
            />
            <input
                type="password"
                placeholder="Password"
                ref={passwordRef}
                required
                className="w-full bg-black text-[#00FFFF] border-2 border-[#00C2FF] rounded-lg p-3 text-2xl focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-offset-black focus:ring-[#00C2FF] transition-all duration-300 text-input-glow"
            />
            <button 
                type="submit" 
                disabled={isLoading}
                className="btn-glow w-full px-8 py-4 bg-transparent border-2 border-[#00C2FF] rounded-lg text-white font-bold text-xl uppercase transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isLoading ? 'Loading...' : 'Sign In'}
            </button>
            <p className="text-center text-lg">
                No account?{' '}
                <button type="button" onClick={onSwitchToRegister} className="font-bold underline hover:text-white transition-colors">
                    Register here
                </button>
            </p>
        </form>
    );
};

const RegisterPage = ({ onRegister, onSwitchToLogin, setSnackbar, isLoading }) => {
    const emailRef = useRef(null);
    const passwordRef = useRef(null);

    const handleRegister = async (e) => {
        e.preventDefault();
        if (isLoading) return;
        try {
            await onRegister(emailRef.current.value, passwordRef.current.value);
        } catch (error) {
            showSnackbar(error.message, setSnackbar);
        }
    };

    return (
        <form onSubmit={handleRegister} className="w-full flex flex-col items-center space-y-6">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-widest uppercase text-center neon-glow mb-4">
                Register
            </h1>
            <input
                type="email"
                placeholder="Email"
                ref={emailRef}
                required
                className="w-full bg-black text-[#00FFFF] border-2 border-[#00C2FF] rounded-lg p-3 text-2xl focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-offset-black focus:ring-[#00C2FF] transition-all duration-300 text-input-glow"
            />
            <input
                type="password"
                placeholder="Password"
                ref={passwordRef}
                required
                className="w-full bg-black text-[#00FFFF] border-2 border-[#00C2FF] rounded-lg p-3 text-2xl focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-offset-black focus:ring-[#00C2FF] transition-all duration-300 text-input-glow"
            />
            <button 
                type="submit"
                disabled={isLoading}
                className="btn-glow w-full px-8 py-4 bg-transparent border-2 border-[#00C2FF] rounded-lg text-white font-bold text-xl uppercase transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isLoading ? 'Loading...' : 'Create Account'}
            </button>
            <p className="text-center text-lg">
                Already have an account?{' '}
                <button type="button" onClick={onSwitchToLogin} className="font-bold underline hover:text-white transition-colors">
                    Login here
                </button>
            </p>
        </form>
    );
};

const GameTracker = ({ user, auth, onLogout }) => {
    const [sessionCount, setSessionCount] = useState(0);
    const [isAdmin, setIsAdmin] = useState(false);
    const [snackbar, setSnackbar] = useState('');
    const minutesInputRef = useRef(null);
    const wsRef = useRef(null);

    const showLocalSnackbar = (message) => {
        setSnackbar(message);
        setTimeout(() => setSnackbar(''), 3000);
    };
    
    useEffect(() => {
        const connectWebSocket = async (uid) => {
            if (wsRef.current && wsRef.current.readyState < 2) {
                wsRef.current.close();
            }
            const token = await auth.currentUser.getIdToken();
            const ws = new WebSocket(`${API_BASE_URL}/ws?token=${token}`);
            wsRef.current = ws;

            ws.onopen = () => console.log("WebSocket connection established.");
            ws.onmessage = (event) => {
                const data = JSON.parse(event.data);
                setSessionCount(data.sessionCount || 0);
            };
            ws.onerror = (error) => console.error("WebSocket error:", error);
            ws.onclose = () => {
                console.log("WebSocket connection closed. Retrying in 5 seconds...");
                setTimeout(() => connectWebSocket(uid), 5000);
            };
        };

        if (user) {
            getIdTokenResult(user).then((idTokenResult) => {
                const userIsAdmin = !!idTokenResult.claims.role && idTokenResult.claims.role === "admin";
                setIsAdmin(userIsAdmin);
            });
            connectWebSocket(user.uid);
        }

        return () => {
            if (wsRef.current) wsRef.current.close();
        };
    }, [user, auth]);

    const handleStartSesh = async () => {
        const minutes = parseInt(minutesInputRef.current.value, 10);
        if (isNaN(minutes) || minutes <= 0) {
            showLocalSnackbar('enter valid gaming duration.');
            return;
        }

        try {
            const token = await auth.currentUser.getIdToken();
            const response = await fetch(`${HTTP_API_BASE_URL}/sessions`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!response.ok) throw new Error('Failed to start session.');
            
            showLocalSnackbar(`sesh started! break in ${minutes} minutes.`);
            
            if ("Notification" in window && Notification.permission !== "denied") {
                Notification.requestPermission().then(permission => {
                    if (permission === "granted") {
                        setTimeout(() => {
                            new Notification("🎮 Break Time!", {
                                body: "game sesh over! take a break!",
                                icon: "https://placehold.co/128x128/000000/FFFFFF?text=🎮"
                            });
                        }, minutes * 60 * 1000);
                    }
                });
            }

        } catch (error) {
            showLocalSnackbar(`Error: ${error.message}`);
        }
    };

    const handleResetSessions = async () => {
        try {
            const token = await auth.currentUser.getIdToken();
            await fetch(`${HTTP_API_BASE_URL}/sessions`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
        } catch (error) {
            showLocalSnackbar(`Error: ${error.message}`);
        }
    };

    const handleDeleteAllSessions = async () => {
        if (!isAdmin) {
            showLocalSnackbar("You don't have permission for this action.");
            return;
        }
        try {
            const token = await auth.currentUser.getIdToken();
            await fetch(`${HTTP_API_BASE_URL}/admin/sessions`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            showLocalSnackbar("All user sessions deleted!");
        } catch (error) {
            showLocalSnackbar(`Error: ${error.message}`);
        }
    };

    return (
        <>
            <div className="container max-w-lg mx-auto p-8 rounded-2xl border-4 border-[#00FFFF] shadow-[0_0_20px_#00FFFF] flex flex-col items-center space-y-8 bg-black bg-opacity-70 text-[#00FFFF] backdrop-blur-sm relative">
                <button onClick={onLogout} className="absolute top-4 right-4 btn-glow px-4 py-2 bg-transparent border-2 border-red-500 rounded-lg text-white font-bold uppercase text-sm">Logout</button>
                <h1 className="text-4xl sm:text-5xl font-bold tracking-widest uppercase text-center neon-glow">
                    gam3boi break
                </h1>
                <div className="text-center flex flex-col items-center">
                    <h2 className="text-2xl sm:text-3xl font-semibold mb-2">
                        gaming sessions completed:
                    </h2>
                    <div className="relative">
                        <span className="text-6xl sm:text-8xl font-extrabold neon-glow">
                            {sessionCount}
                        </span>
                    </div>
                </div>
                <div className="w-full flex flex-col items-center">
                    <label htmlFor="minutes-input" className="block text-xl font-medium mb-2 uppercase tracking-wide">
                        gaming duration (minutes)
                    </label>
                    <input
                        id="minutes-input"
                        type="number"
                        defaultValue="60"
                        ref={minutesInputRef}
                        className="w-full bg-black text-[#00FFFF] border-2 border-[#00C2FF] rounded-lg p-3 text-2xl focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-offset-black focus:ring-[#00C2FF] transition-all duration-300 text-input-glow"
                    />
                </div>
                <button
                    onClick={handleStartSession}
                    className="btn-glow flex items-center justify-center space-x-2 px-8 py-4 bg-transparent border-2 border-[#00C2FF] rounded-lg text-white font-bold text-xl uppercase transition-all duration-300"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" className="w-7 h-7" viewBox="0 0 16 16"><path d="M10.804 8 5 4.633v6.734zM.804 13.048A1.5 1.5 0 0 1 0 11.548V4.452a1.5 1.5 0 0 1 2.212-1.355l8.586 5.093a1.5 1.5 0 0 1 0 2.71l-8.586 5.093A1.5 1.5 0 0 1 .804 13.048z"/></svg>
                    <span>start game sesh</span>
                </button>
                <button
                    onClick={handleResetSessions}
                    className="btn-glow flex items-center justify-center space-x-2 px-8 py-4 bg-transparent border-2 border-red-500 rounded-lg text-white font-bold text-xl uppercase transition-all duration-300"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" className="w-7 h-7" viewBox="0 0 16 16"><path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"/><path d="M8 15A7 7 0 1 0 8 1a7 7 0 0 0 0 14zm0 1A8 8 0 1 1 8 0a8 8 0 0 1 0 16z"/></svg>
                    <span>reset sessions</span>
                </button>
                {isAdmin && (
                    <button
                        onClick={handleDeleteAllSessions}
                        className="btn-glow flex items-center justify-center space-x-2 px-8 py-4 bg-transparent border-2 border-red-800 rounded-lg text-white font-bold text-xl uppercase transition-all duration-300"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" className="w-7 h-7" viewBox="0 0 16 16"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/><path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4L4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/></svg>
                        <span>delete all sessions</span>
                    </button>
                )}
                <div className="text-center text-sm mt-4">
                    <span className="block">Your User ID:</span>
                    <span id="user-id-display" className="font-bold text-[#00C2FF] block text-base break-all">
                        {user.uid}
                    </span>
                </div>
            </div>
            <div className={`snack-bar ${snackbar ? 'show' : ''}`}>
                {snackbar}
            </div>
        </>
    );
};


// main app
const App = () => {
    const [user, setUser] = useState(null);
    const [auth, setAuth] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [view, setView] = useState('login'); 
    const [snackbar, setSnackbar] = useState('');

    useEffect(() => {
        try {
            // start Firebase
            const app = initializeApp(firebaseConfig);
            const authInstance = getAuth(app);
            setAuth(authInstance);

            const unsubscribe = onAuthStateChanged(authInstance, (currentUser) => {
                setUser(currentUser);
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

    const renderContent = () => {
        if (user) {
            return <GameTracker user={user} auth={auth} onLogout={handleLogout} />;
        }
        
        // Unauthenticated state
        return (
            <div className="container max-w-lg mx-auto p-8 rounded-2xl border-4 border-[#00FFFF] shadow-[0_0_20px_#00FFFF] flex flex-col items-center space-y-8 bg-black bg-opacity-70 text-[#00FFFF] backdrop-blur-sm">
                {view === 'login' ? (
                    <LoginPage 
                        onLogin={handleLogin} 
                        onSwitchToRegister={() => setView('register')} 
                        setSnackbar={setSnackbar}
                        isLoading={isLoading}
                    />
                ) : (
                    <RegisterPage 
                        onRegister={handleRegister} 
                        onSwitchToLogin={() => setView('login')} 
                        setSnackbar={setSnackbar}
                        isLoading={isLoading}
                    />
                )}
            </div>
        );
    };

    return (
        <div className="relative flex items-center justify-center min-h-screen p-4 bg-black bg-cover bg-center" style={{ backgroundImage: "url('https://cs7.pikabu.ru/post_img/big/2019/06/20/10/1561047489125728173.jpg')" }}>
            {renderContent()}
            <div className={`snack-bar ${snackbar ? 'show' : ''}`}>
                {snackbar}
            </div>
        </div>
    );
};

export default App;
