// src/App.tsx
import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Container, Alert, Snackbar } from '@mui/material';
import Header from './components/Header';
import DirectIntegration from './components/DirectIntegration';
import ManualCopyPaste from './components/ManualCopyPaste';
import CommodityIntegration from './components/CommodityIntegration';
import CommodityManualCopyPaste from './components/CommodityManualCopyPaste';
import { checkServerHealth } from './services/api';

const App: React.FC = () => {
  const [serverConnected, setServerConnected] = useState<boolean>(true);
  const [showConnectionError, setShowConnectionError] = useState<boolean>(false);

  // Check server connection on mount
  useEffect(() => {
    const checkConnection = async () => {
      const isConnected = await checkServerHealth();
      setServerConnected(isConnected);
      setShowConnectionError(!isConnected);
    };

    checkConnection();
    
    // Set up polling every 30 seconds
    const intervalId = setInterval(checkConnection, 30000);
    
    // Cleanup on unmount
    return () => clearInterval(intervalId);
  }, []);

  const handleCloseError = (event?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') {
      return;
    }
    setShowConnectionError(false);
  };

  return (
    <Router>
      <Header />
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        {/* Server connection error */}
        <Snackbar 
          open={showConnectionError} 
          autoHideDuration={6000} 
          onClose={handleCloseError}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          <Alert 
            onClose={handleCloseError} 
            severity="error" 
            sx={{ width: '100%' }}
          >
            Cannot connect to the API server. Please ensure the server is running.
          </Alert>
        </Snackbar>

        <Routes>
          {/* Forex routes */}
          <Route path="/" element={<DirectIntegration />} />
          <Route path="/copy-paste" element={<ManualCopyPaste />} />
          
          {/* Commodity routes */}
          <Route path="/commodity" element={<CommodityIntegration />} />
          <Route path="/commodity/copy-paste" element={<CommodityManualCopyPaste />} />
          
          {/* Redirect to home for unknown paths */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Container>
    </Router>
  );
};

export default App;