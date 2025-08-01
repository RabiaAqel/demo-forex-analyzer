// src/components/ManualCopyPaste.tsx
import React, { useState } from 'react';
import {
  Paper,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  GridLegacy as Grid,
  Box,
  Alert,
  Divider,
  IconButton,
  Link,
  SelectChangeEvent
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import FormatAlignLeftIcon from '@mui/icons-material/FormatAlignLeft';
import { getForexMCPContext, ForexMCPContextResponse } from '../services/api';
import Loading from './Loading';
import ForexChart from './ForexChart';

// Currency options
const baseCurrencies = [
  { code: 'EUR', name: 'Euro' },
  { code: 'USD', name: 'US Dollar' },
  { code: 'GBP', name: 'British Pound' },
  { code: 'JPY', name: 'Japanese Yen' },
  { code: 'AUD', name: 'Australian Dollar' },
  { code: 'CAD', name: 'Canadian Dollar' },
  { code: 'CHF', name: 'Swiss Franc' }
];

const quoteCurrencies = [
  { code: 'USD', name: 'US Dollar' },
  { code: 'EUR', name: 'Euro' },
  { code: 'GBP', name: 'British Pound' },
  { code: 'JPY', name: 'Japanese Yen' },
  { code: 'AUD', name: 'Australian Dollar' },
  { code: 'CAD', name: 'Canadian Dollar' },
  { code: 'CHF', name: 'Swiss Franc' }
];

const ManualCopyPaste: React.FC = () => {
  // Form state
  const [baseCurrency, setBaseCurrency] = useState<string>('EUR');
  const [quoteCurrency, setQuoteCurrency] = useState<string>('USD');
  const [query, setQuery] = useState<string>('');
  
  // Response state
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [mcpContext, setMcpContext] = useState<string | null>(null);
  const [contextResponse, setContextResponse] = useState<ForexMCPContextResponse | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  
  const handleBaseCurrencyChange = (event: SelectChangeEvent) => {
    setBaseCurrency(event.target.value);
  };
  
  const handleQuoteCurrencyChange = (event: SelectChangeEvent) => {
    setQuoteCurrency(event.target.value);
  };
  
  const handleQueryChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
  };
  
  const handleGenerateContext = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!query.trim()) {
      setError('Please enter a forex question');
      return;
    }
    
    if (baseCurrency === quoteCurrency) {
      setError('Base and quote currencies must be different');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      setCopied(false);
      
      const response = await getForexMCPContext(baseCurrency, quoteCurrency, query);
      setMcpContext(response.mcpFormattedMessage);
      setContextResponse(response);
    } catch (err) {
      console.error('Error generating MCP context:', err);
      setError('An error occurred while generating the MCP context. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleCopyContext = () => {
    if (mcpContext) {
      navigator.clipboard.writeText(mcpContext)
        .then(() => {
          setCopied(true);
          // Reset the copied state after 3 seconds
          setTimeout(() => setCopied(false), 3000);
        })
        .catch(err => {
          console.error('Error copying to clipboard:', err);
          setError('Failed to copy to clipboard. Please select the text manually and copy it.');
        });
    }
  };
  
  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>
        Generate MCP Context
      </Typography>
      
      <Typography variant="body1" color="textSecondary" paragraph>
        Generate Model Context Protocol (MCP) formatted context for forex data that you can copy and paste into ChatGPT or other LLMs.
      </Typography>
      
      <Paper elevation={2} sx={{ p: 3, mb: 4 }}>
        <form onSubmit={handleGenerateContext}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel id="base-currency-label">Base Currency</InputLabel>
                <Select
                  labelId="base-currency-label"
                  id="base-currency"
                  value={baseCurrency}
                  label="Base Currency"
                  onChange={handleBaseCurrencyChange}
                >
                  {baseCurrencies.map((currency) => (
                    <MenuItem key={currency.code} value={currency.code}>
                      {currency.code} - {currency.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel id="quote-currency-label">Quote Currency</InputLabel>
                <Select
                  labelId="quote-currency-label"
                  id="quote-currency"
                  value={quoteCurrency}
                  label="Quote Currency"
                  onChange={handleQuoteCurrencyChange}
                >
                  {quoteCurrencies.map((currency) => (
                    <MenuItem key={currency.code} value={currency.code}>
                      {currency.code} - {currency.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                id="query"
                label="Your Forex Question"
                placeholder="e.g., What is the current trend? Is this a good time to buy?"
                multiline
                rows={3}
                value={query}
                onChange={handleQueryChange}
                required
              />
            </Grid>
            
            <Grid item xs={12}>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                size="large"
                startIcon={<FormatAlignLeftIcon />}
                disabled={loading}
              >
                Generate MCP Context
              </Button>
            </Grid>
          </Grid>
        </form>
      </Paper>
      
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}
      
      {loading && <Loading message="Generating MCP context, please wait..." />}
      
      {mcpContext && !loading && (
        <Box mt={4}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h5">
                MCP Context to Copy
              </Typography>
              
              <IconButton 
                color={copied ? "success" : "primary"} 
                onClick={handleCopyContext}
                aria-label="copy to clipboard"
              >
                {copied ? <CheckCircleOutlineIcon /> : <ContentCopyIcon />}
              </IconButton>
            </Box>
            
            <Divider sx={{ mb: 2 }} />
            
            <Box 
              sx={{ 
                p: 2, 
                backgroundColor: '#f5f5f5', 
                borderRadius: 1, 
                maxHeight: '400px', 
                overflowY: 'auto',
                whiteSpace: 'pre-wrap',
                fontFamily: 'monospace',
                fontSize: '0.875rem'
              }}
            >
              {mcpContext}
            </Box>
            
            <Box mt={4}>
              <Typography variant="h6" gutterBottom>
                Instructions
              </Typography>
              <ol>
                <li>
                  <Typography variant="body1" gutterBottom>
                    Copy the MCP context above using the copy button
                  </Typography>
                </li>
                <li>
                  <Typography variant="body1" gutterBottom>
                    Go to{' '}
                    <Link 
                      href="https://chat.openai.com" 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      ChatGPT
                    </Link>
                    {' '}or your preferred LLM chat interface
                  </Typography>
                </li>
                <li>
                  <Typography variant="body1" gutterBottom>
                    Paste the MCP context into the chat
                  </Typography>
                </li>
                <li>
                  <Typography variant="body1" gutterBottom>
                    Ask additional questions about the forex data
                  </Typography>
                </li>
              </ol>
            </Box>
          </Paper>
          
          {/* Display chart if data is available */}
          {contextResponse && contextResponse.rawData && (
            <ForexChart 
              data={contextResponse.rawData}
              baseCurrency={baseCurrency}
              quoteCurrency={quoteCurrency}
            />
          )}
        </Box>
      )}
    </>
  );
};

export default ManualCopyPaste;