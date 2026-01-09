import React, { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { CogIcon } from '../components/icons.jsx'; 
import { useNavigate } from 'react-router-dom'; 
import { getFirestore, doc, getDoc } from 'firebase/firestore'; 

const GameTracker = ({ user, auth, onLogout, showSnackbar, API_BASE_URL, HTTP_API_BASE_URL }) => {
    const [sessionCount, setSessionCount] = useState(0);
    const [isAdmin, setIsAdmin] = useState(false);
    const minutesInputRef = useRef(null);
    const wsRef = useRef(null);
    const navigate = useNavigate(); 
    const db = getFirestore(); // initialize Firestore

    useEffect(() => {
        // check admin role from Firestore
        const checkUserRole = async () => {
            if (user) {
                try {
                    const userDocRef = doc(db, "users", user.uid);
                    const userSnap = await getDoc(userDocRef);
                    if (userSnap.exists() && userSnap.data().role === 'admin') {
                        setIsAdmin(true);
                    } else {
                        setIsAdmin(false);
                    }
                } catch (error) {
                    console.error("Error fetching user role:", error);
                }
            }
        };
        checkUserRole();
     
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
                if (auth.currentUser) { 
                    setTimeout(() => connectWebSocket(uid), 5000);
                }
            };
        };

        if (user) {
            connectWebSocket(user.uid);
        }

        return () => {
            if (wsRef.current) {
                wsRef.current.close();
            }
        };
    }, [user, auth, API_BASE_URL, db]); // add database dependency

    const handleStartSesh = async () => {
        const minutes = Number.parseInt(minutesInputRef.current.value, 10);
        if (Number.isNaN(minutes) || minutes <= 0) {
            showSnackbar('enter valid gaming duration.');
            return;
        }

        showSnackbar(`sesh started! break in ${minutes} minutes.`);
        
        if ("Notification" in globalThis && globalThis.Notification.permission !== "denied") {
            globalThis.Notification.requestPermission().then(permission => {
                if (permission === "granted") {
                    const showNotification = () => {
                        const notif = new globalThis.Notification("🎮 Break Time!", {
                            body: "game sesh over! take a break!",
                            icon: "https://placehold.co/128x128/000000/FFFFFF?text=🎮"
                        });
                        notif.onclick = () => {
                            try {
                                window.focus();
                            } catch (e) {
                                console.debug('Notification click: failed to focus window', e);
                            }
                            notif.close();
                        };
                    };
                    setTimeout(() => {
                        showNotification();
                    }, minutes * 60 * 1000);
                }
            });
        }

        if (user) {
            try {
                const token = await auth.currentUser.getIdToken();
                const response = await fetch(`${HTTP_API_BASE_URL}/sessions`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (response.ok) {
                    console.log('Session synced with backend.');
                } else {
                    console.error('Failed to sync session with backend.');
                }
                
            } catch (error) {
                console.error(`Error syncing session: ${error.message}`);
            }
        } else {
            console.log('Guest session started (client-side only).');
        }
    };

    const handleResetSessions = async () => {
        if (!user) {
            showSnackbar('You must be logged in to reset sessions.');
            return;
        }

        try {
            const token = await auth.currentUser.getIdToken();
            await fetch(`${HTTP_API_BASE_URL}/sessions`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            showSnackbar('Session count reset.');
        } catch (error) {
            showSnackbar(`Error: ${error.message}`);
        }
    };

    const handleDeleteAllSessions = async () => {
        if (!isAdmin) {
            showSnackbar("You don't have permission for this action.");
            return;
        }
        try {
            const token = await auth.currentUser.getIdToken();
            await fetch(`${HTTP_API_BASE_URL}/admin/sessions`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            showSnackbar("All user sessions deleted!");
        } catch (error) {
            showSnackbar(`Error: ${error.message}`);
        }
    };

    return (
        <div className="container max-w-lg p-8 rounded-2xl border-4 border-[#00FFFF] shadow-[0_0_20px_#00FFFF] flex flex-col space-y-8 bg-black bg-opacity-70 text-[#00FFFF] backdrop-blur-sm">
            
            <div className="w-full flex justify-between items-center pb-4 border-b border-gray-700 border-opacity-50">
                <button 
                    onClick={() => navigate('/modules')} 
                    className="btn-glow px-4 py-2 bg-transparent border-2 border-purple-500 rounded-lg text-white font-bold uppercase text-sm"
                >
                    Modules
                </button>
                
                <div className="flex space-x-2">
                    {user ? (
                        <>
                            <button 
                                onClick={() => navigate('/settings')} 
                                className="btn-glow p-2 bg-transparent border-2 border-gray-500 rounded-lg text-white"
                                title="Settings"
                            >
                                <CogIcon />
                            </button>
                            <button 
                                onClick={onLogout} 
                                className="btn-glow px-4 py-2 bg-transparent border-2 border-red-500 rounded-lg text-white font-bold uppercase text-sm"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <button 
                                onClick={() => navigate('/login')} 
                                className="btn-glow px-4 py-2 bg-transparent border-2 border-cyan-500 rounded-lg text-white font-bold uppercase text-sm"
                            >
                                Login
                            </button>
                            <button 
                                onClick={() => navigate('/register')} 
                                className="btn-glow px-4 py-2 bg-transparent border-2 border-green-500 rounded-lg text-white font-bold uppercase text-sm"
                            >
                                Register
                            </button>
                        </>
                    )}
                </div>
            </div>

            <div className="flex flex-col items-center w-full space-y-8">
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

                <div className="w-full flex flex-col items-center space-y-4 pt-4">
                    <button
                        onClick={handleStartSesh}
                        className="btn-glow w-full flex items-center justify-center space-x-2 px-8 py-4 bg-transparent border-2 border-[#00C2FF] rounded-lg text-white font-bold text-xl uppercase transition-all duration-300"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" className="w-7 h-7" viewBox="0 0 16 16"><path d="M10.804 8 5 4.633v6.734zM.804 13.048A1.5 1.5 0 0 1 0 11.548V4.452a1.5 1.5 0 0 1 2.212-1.355l8.586 5.093a1.5 1.5 0 0 1 0 2.71l-8.586 5.093A1.5 1.5 0 0 1 .804 13.048z"/></svg>
                        <span>start game sesh</span>
                    </button>
                    
                    {user && (
                        <>
                            <button
                                onClick={handleResetSessions}
                                className="btn-glow w-full flex items-center justify-center space-x-2 px-8 py-4 bg-transparent border-2 border-red-500 rounded-lg text-white font-bold text-xl uppercase transition-all duration-300"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" className="w-7 h-7" viewBox="0 0 16 16"><path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"/><path d="M8 15A7 7 0 1 0 8 1a7 7 0 0 0 0 14zm0 1A8 8 0 1 1 8 0a8 8 0 0 1 0 16z"/></svg>
                                <span>reset sessions</span>
                            </button>
                            {isAdmin && (
                                <button
                                    onClick={handleDeleteAllSessions}
                                    className="btn-glow w-full flex items-center justify-center space-x-2 px-8 py-4 bg-transparent border-2 border-red-800 rounded-lg text-white font-bold text-xl uppercase transition-all duration-300"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" className="w-7 h-7" viewBox="0 0 16 16"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/><path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4L4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/></svg>
                                    <span>delete all sessions</span>
                                </button>
                            )}
                        </>
                    )}
                </div>

                {user && (
                    <div className="text-center text-sm pt-4 border-t border-gray-700 border-opacity-50 w-full">
                        <span className="block">Your User ID:</span>
                        <span id="user-id-display" className="font-bold text-[#00C2FF] block text-base break-all">
                            {user?.uid}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
};

GameTracker.propTypes = {
    user: PropTypes.shape({
        uid: PropTypes.string
    }),
    auth: PropTypes.object,
    onLogout: PropTypes.func,
    showSnackbar: PropTypes.func.isRequired,
    API_BASE_URL: PropTypes.string.isRequired,
    HTTP_API_BASE_URL: PropTypes.string.isRequired
};

GameTracker.defaultProps = {
    user: null,
    auth: null,
    onLogout: () => {},
};

export default GameTracker;