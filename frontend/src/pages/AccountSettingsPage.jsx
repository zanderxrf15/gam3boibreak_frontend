import React, { useState, useRef } from 'react';
import { sendPasswordResetEmail, deleteUser } from 'firebase/auth';

// A re-usable modal component for confirmations
const ConfirmationModal = ({
  title,
  message,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
  show,
}) => {
  if (!show) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 backdrop-blur-sm">
      <div className="container max-w-md p-8 rounded-2xl border-4 border-red-500 shadow-[0_0_20px_#ff0000] flex flex-col space-y-6 bg-black text-white">
        <h2 className="text-3xl font-bold neon-glow text-red-500">{title}</h2>
        <p className="text-lg text-gray-300">{message}</p>
        <div className="flex justify-end space-x-4">
          <button
            onClick={onCancel}
            className="btn-glow px-4 py-2 bg-transparent border-2 border-gray-500 rounded-lg text-white font-bold uppercase text-sm"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className="btn-glow px-4 py-2 bg-red-600 border-2 border-red-500 rounded-lg text-white font-bold uppercase text-sm"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};


const AccountSettingsPage = ({ user, auth, setView, showSnackbar }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const newPasswordRef = useRef(null); // This is just for the email, but we'll re-use the ref

  const handlePasswordReset = async () => {
    setIsLoading(true);
    try {
      await sendPasswordResetEmail(auth, user.email);
      showSnackbar("Password reset email sent! Check your inbox.");
    } catch (error) {
      showSnackbar(`Error: ${error.message}`);
    }
    setIsLoading(false);
  };

  const handleDeleteAccount = async () => {
    setIsLoading(true);
    setShowDeleteModal(false);
    try {
      await deleteUser(user);
      // User will be auto-logged out by onAuthStateChanged
      showSnackbar("Account deleted successfully.");
    } catch (error) {
      showSnackbar(`Error: ${error.message}. You may need to log in again to delete your account.`);
    }
    // No need to setIsLoading(false) as the component will unmount
  };

  return (
    <>
      <div className="container max-w-2xl p-8 rounded-2xl border-4 border-[#00FFFF] shadow-[0_0_20px_#00FFFF] bg-black bg-opacity-70 text-[#00FFFF] backdrop-blur-sm flex flex-col space-y-8">
        
        {/* --- Header --- */}
        <div className="w-full flex justify-between items-center pb-4 border-b border-gray-700 border-opacity-50">
          <button 
              onClick={() => setView('gameTracker')} // Go back to the main app
              className="btn-glow px-4 py-2 bg-transparent border-2 border-red-500 rounded-lg text-white font-bold uppercase text-sm"
          >
              Back
          </button>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-widest uppercase text-center neon-glow">
            Settings
          </h1>
          <div className="w-20"></div> {/* Empty div to balance the header */}
        </div>
        {/* --- End of Header --- */}

        {/* --- Account Info --- */}
        <div className="w-full flex flex-col items-center space-y-4">
          <label className="block text-xl font-medium uppercase tracking-wide">
            Account Email
          </label>
          <p className="w-full bg-black text-gray-400 border-2 border-[#00C2FF] rounded-lg p-3 text-2xl text-input-glow text-center">
            {user.email}
          </p>
        </div>
        
        {/* --- Change Password --- */}
        <div className="w-full flex flex-col items-center space-y-4 pt-4 border-t border-gray-700 border-opacity-50">
          <label className="block text-xl font-medium uppercase tracking-wide">
            Change Password
          </label>
          <p className="text-center text-gray-400">
            Click the button below to send a password reset link to your email.
          </p>
          <button
              onClick={handlePasswordReset}
              disabled={isLoading}
              className="btn-glow w-full flex items-center justify-center space-x-2 px-8 py-4 bg-transparent border-2 border-[#00C2FF] rounded-lg text-white font-bold text-xl uppercase transition-all duration-300 disabled:opacity-50"
          >
              Send Reset Email
          </button>
        </div>
        
        {/* --- Delete Account --- */}
        <div className="w-full flex flex-col items-center space-y-4 pt-4 border-t border-gray-700 border-opacity-50">
          <label className="block text-xl font-medium uppercase tracking-wide text-red-500">
            Danger Zone
          </label>
          <p className="text-center text-gray-400">
            This action is permanent and cannot be undone. All your session data will be lost.
          </p>
          <button
              onClick={() => setShowDeleteModal(true)}
              disabled={isLoading}
              className="btn-glow w-full flex items-center justify-center space-x-2 px-8 py-4 bg-red-600 bg-opacity-50 border-2 border-red-500 rounded-lg text-white font-bold text-xl uppercase transition-all duration-300 disabled:opacity-50"
          >
              Delete My Account
          </button>
        </div>
      </div>

      <ConfirmationModal
        title="Delete Account?"
        message="Are you sure you want to permanently delete your account? This action cannot be undone."
        confirmText="Yes, Delete It"
        cancelText="Cancel"
        show={showDeleteModal}
        onConfirm={handleDeleteAccount}
        onCancel={() => setShowDeleteModal(false)}
      />
    </>
  );
};

export default AccountSettingsPage;