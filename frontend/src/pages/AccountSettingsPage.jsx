import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { sendPasswordResetEmail, deleteUser } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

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

ConfirmationModal.propTypes = {
  title: PropTypes.string.isRequired,
  message: PropTypes.string,
  confirmText: PropTypes.string,
  cancelText: PropTypes.string,
  onConfirm: PropTypes.func,
  onCancel: PropTypes.func,
  show: PropTypes.bool,
};

const AccountSettingsPage = ({ user, auth, showSnackbar }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const navigate = useNavigate();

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
      // user will be auto-logged out by onAuthStateChanged
      showSnackbar("Account deleted successfully.");
    } catch (error) {
      showSnackbar(`Error: ${error.message}. You may need to log in again to delete your account.`);
    }
  };

  return (
    <>
      <div className="container max-w-2xl p-8 rounded-2xl border-4 border-[#00FFFF] shadow-[0_0_20px_#00FFFF] bg-black bg-opacity-70 text-[#00FFFF] backdrop-blur-sm flex flex-col space-y-8">
        
        {/* --- Header --- */}
        <div className="w-full flex justify-between items-center pb-4 border-b border-gray-700 border-opacity-50">
          <button 
              onClick={() => navigate('/')} 
              className="btn-glow px-4 py-2 bg-transparent border-2 border-red-500 rounded-lg text-white font-bold uppercase text-sm"
          >
              Back
          </button>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-widest uppercase text-center neon-glow">
            Settings
          </h1>
          <div className="w-20"></div> {/* Empty div to balance header */}
        </div>
        {/* --- End of Header --- */}

        <div className="w-full flex flex-col items-center space-y-4">
          <label htmlFor="account-email" className="block text-xl font-medium uppercase tracking-wide">
            Account Email
          </label>
          <p id="account-email" className="w-full bg-black text-gray-400 border-2 border-[#00C2FF] rounded-lg p-3 text-2xl text-input-glow text-center">
            {user.email}
          </p>
        </div>
        <div className="w-full flex flex-col items-center space-y-4 pt-4 border-t border-gray-700 border-opacity-50">
          <label htmlFor="send-reset-email" className="block text-xl font-medium uppercase tracking-wide">
            Change Password
          </label>
          <p className="text-center text-gray-400">
            Click the button below to send a password reset link to your email.
          </p>
          <button
              id="send-reset-email"
              onClick={handlePasswordReset}
              disabled={isLoading}
              className="btn-glow w-full flex items-center justify-center space-x-2 px-8 py-4 bg-transparent border-2 border-[#00C2FF] rounded-lg text-white font-bold text-xl uppercase transition-all duration-300 disabled:opacity-50"
          >
              Send Reset Email
          </button>
        <div className="w-full flex flex-col items-center space-y-4 pt-4 border-t border-gray-700 border-opacity-50">
          <label htmlFor="delete-account" className="block text-xl font-medium uppercase tracking-wide text-red-500">
            Danger Zone
          </label>
          <p className="text-center text-gray-400">
            This action is permanent and cannot be undone. All your session data will be lost.
          </p>
          <button
              id="delete-account"
              onClick={() => setShowDeleteModal(true)}
              disabled={isLoading}
              className="btn-glow w-full flex items-center justify-center space-x-2 px-8 py-4 bg-red-600 bg-opacity-50 border-2 border-red-500 rounded-lg text-white font-bold text-xl uppercase transition-all duration-300 disabled:opacity-50"
          >
              Delete My Account
          </button>
        </div>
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

AccountSettingsPage.propTypes = {
  user: PropTypes.shape({
    email: PropTypes.string,
  }),
  auth: PropTypes.object,
  showSnackbar: PropTypes.func,
};

export default AccountSettingsPage;