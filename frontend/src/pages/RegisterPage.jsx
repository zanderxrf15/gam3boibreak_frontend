import React, { useRef } from 'react';

const RegisterPage = ({ onRegister, onSwitchToLogin, setSnackbar, isLoading }) => {
    const emailRef = useRef(null);
    const passwordRef = useRef(null);

    const handleRegister = async (e) => {
        e.preventDefault();
        if (isLoading) return;
        try {
            await onRegister(emailRef.current.value, passwordRef.current.value);
        } catch (error) {
            setSnackbar(error.message);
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
                className="w-full bg-black text-[#00FFFF] border-2 border-[#00C2FF] rounded-lg p-3 text-2xl focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-offset-black focus:ring-[#0mC2FF] transition-all duration-300 text-input-glow"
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

export default RegisterPage;