// AuthModalManager.jsx (放在 client/src/components/Modals 目录下)
import React from 'react';
import LoginModal from './LoginModal';
import { useAuthContext } from '../Contexts/AuthContext';

export default function AuthModalManager() {
  const { 
    showLoginModal, 
    setShowLoginModal,
    handleLoginSuccess
  } = useAuthContext();
  
  return (
    <LoginModal 
      show={showLoginModal} 
      handleClose={() => setShowLoginModal(false)} 
      onLoginSuccess={handleLoginSuccess}
    />
  );
}