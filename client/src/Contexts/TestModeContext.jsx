// TestModeContext.jsx (放在 client/src/contexts 目录下)
import React, { createContext, useState, useEffect, useContext } from 'react';

const TestModeContext = createContext();

export const useTestModeContext = () => useContext(TestModeContext);

export const TestModeProvider = ({ children }) => {
  const [showTestButtons, setShowTestButtons] = useState(false);
  
  useEffect(() => {
    // 设置键盘快捷键来显示/隐藏测试按钮 (按下 Ctrl+Alt+T)
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.altKey && e.key === 't') {
        setShowTestButtons(prev => !prev);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);
  
  return (
    <TestModeContext.Provider value={{
      showTestButtons
    }}>
      {children}
    </TestModeContext.Provider>
  );
};