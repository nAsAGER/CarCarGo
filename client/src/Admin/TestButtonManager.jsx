// TestButtonManager.jsx (放在 client/src/components/Admin 目录下)
import React from 'react';
import TestButtons from './TestButtons';
import { useTestModeContext } from '../Contexts/TestModeContext';
import { useAuthContext } from '../Contexts/AuthContext';

export default function TestButtonManager() {
  const { showTestButtons } = useTestModeContext();
  const { isLoggedIn } = useAuthContext();
  
  return (
    <>
      {showTestButtons && isLoggedIn && <TestButtons />}
      
      {/* 隐藏的指示信息 */}
      {isLoggedIn && (
        <div style={{ position: 'fixed', bottom: 5, left: 5, fontSize: '10px', color: '#999', zIndex: 1000 }}>
          Press Ctrl+Alt+T to toggle test buttons
        </div>
      )}
    </>
  );
}