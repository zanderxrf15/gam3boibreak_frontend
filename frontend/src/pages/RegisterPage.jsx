import React, { useRef } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';

const RegisterPage = ({ onRegister, setSnackbar, isLoading }) => {
    const emailRef = useRef(null);
    const passwordRef = useRef(null);
    const navigate = useNavigate();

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
                className="w-full bg-black text-[#00FFFF] border-2 border-[#00C2FF] rounded-lg p-3 text-2xl focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-offset-black focus:ring-[#00C2FF] transition-all duration-300 text-input-glow" // Fixed typo 0mC2FF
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
                <button 
                    type="button" 
                    onClick={() => navigate('/login')}
                    className="font-bold underline hover:text-white transition-colors"
                >
                    Login here
                </button>
            </p>

            <p className="text-center text-lg pt-4 border-t border-gray-700 w-full">
                <button 
                    type="button" 
                    onClick={() => navigate('/')} // navigate to main page
                    className="font-bold underline hover:text-white transition-colors"
                >
                    Back
                </button>
            </p>
        </form>
    );
};

RegisterPage.propTypes = {
    onRegister: PropTypes.func.isRequired,
    setSnackbar: PropTypes.func.isRequired,
    isLoading: PropTypes.bool
};

export default RegisterPage;