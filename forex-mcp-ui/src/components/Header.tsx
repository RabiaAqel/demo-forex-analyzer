// src/components/Header.tsx
import React, { useState } from 'react';
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  Box, 
  Tab, 
  Tabs, 
  Container,
  Button,
  Menu,
  MenuItem
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import CurrencyExchangeIcon from '@mui/icons-material/CurrencyExchange';
import OilBarrelIcon from '@mui/icons-material/OilBarrel';

const Header: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Menu state
  const [marketMenuAnchor, setMarketMenuAnchor] = useState<null | HTMLElement>(null);
  const [modeMenuAnchor, setModeMenuAnchor] = useState<null | HTMLElement>(null);

  // Handle menu open/close
  const handleMarketMenuOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    setMarketMenuAnchor(event.currentTarget);
  };

  const handleMarketMenuClose = () => {
    setMarketMenuAnchor(null);
  };

  const handleModeMenuOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    setModeMenuAnchor(event.currentTarget);
  };

  const handleModeMenuClose = () => {
    setModeMenuAnchor(null);
  };

  // Handle navigation
  const navigateTo = (path: string) => {
    navigate(path);
    handleMarketMenuClose();
    handleModeMenuClose();
  };

  // Determine active tab
  const isForexActive = location.pathname === '/' || location.pathname === '/copy-paste';
  const isCommodityActive = location.pathname.includes('/commodity');
  
  const isDirectMode = location.pathname === '/' || location.pathname === '/commodity';
  const isCopyPasteMode = location.pathname === '/copy-paste' || location.pathname === '/commodity/copy-paste';
  
  return (
    <AppBar position="static" color="primary" elevation={3}>
      <Container maxWidth="lg">
        <Toolbar>
          <TrendingUpIcon fontSize="large" sx={{ mr: 2 }} />
          <Typography variant="h5" component="div" sx={{ flexGrow: 1 }}>
            MCP Financial Assistant
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 2 }}>
            {/* Market Type Menu */}
            <Button
              color="inherit"
              onClick={handleMarketMenuOpen}
              endIcon={<ArrowDropDownIcon />}
              startIcon={isForexActive ? <CurrencyExchangeIcon /> : <OilBarrelIcon />}
            >
              {isForexActive ? 'Forex' : 'Commodities'}
            </Button>
            <Menu
              anchorEl={marketMenuAnchor}
              open={Boolean(marketMenuAnchor)}
              onClose={handleMarketMenuClose}
            >
              <MenuItem 
                onClick={() => navigateTo(isDirectMode ? '/' : '/copy-paste')}
                selected={isForexActive}
              >
                <CurrencyExchangeIcon sx={{ mr: 1 }} />
                Forex
              </MenuItem>
              <MenuItem 
                onClick={() => navigateTo(isDirectMode ? '/commodity' : '/commodity/copy-paste')}
                selected={isCommodityActive}
              >
                <OilBarrelIcon sx={{ mr: 1 }} />
                Commodities
              </MenuItem>
            </Menu>
            
            {/* Mode Type Menu */}
            <Button
              color="inherit"
              onClick={handleModeMenuOpen}
              endIcon={<ArrowDropDownIcon />}
            >
              {isDirectMode ? 'Direct Analysis' : 'Copy/Paste Mode'}
            </Button>
            <Menu
              anchorEl={modeMenuAnchor}
              open={Boolean(modeMenuAnchor)}
              onClose={handleModeMenuClose}
            >
              <MenuItem 
                onClick={() => navigateTo(isForexActive ? '/' : '/commodity')}
                selected={isDirectMode}
              >
                Direct Analysis
              </MenuItem>
              <MenuItem 
                onClick={() => navigateTo(isForexActive ? '/copy-paste' : '/commodity/copy-paste')}
                selected={isCopyPasteMode}
              >
                Copy/Paste Mode
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Header;