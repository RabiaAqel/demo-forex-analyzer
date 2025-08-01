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
  SelectChangeEvent
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import { analyzeForex, ForexAnalysisResult } from '../services/api';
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

const llmProviders = [
  { value: 'openai', label: 'OpenAI (GPT-4)' },
  { value: 'claude', label: 'Anthropic (Claude)' }
];

const DirectIntegration: React.FC = () => {
  // Form state
  const [baseCurrency, setBaseCurrency] = useState<string>('EUR');
  const [quoteCurrency, setQuoteCurrency] = useState<string>('USD');
  const [query, setQuery] = useState<string>('');
  const [llmProvider, setLlmProvider] = useState<string>('openai');
  
  // Response state
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ForexAnalysisResult | null>(null);
  
  const handleBaseCurrencyChange = (event: SelectChangeEvent) => {
    setBaseCurrency(event.target.value);
  };
  
  const handleQuoteCurrencyChange = (event: SelectChangeEvent) => {
    setQuoteCurrency(event.target.value);
  };
  
  const handleLlmProviderChange = (event: SelectChangeEvent) => {
    setLlmProvider(event.target.value);
  };
  
  const handleQueryChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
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
      
      const data = await analyzeForex(baseCurrency, quoteCurrency, query, llmProvider);
      setResult(data);
    } catch (err) {
      console.error('Error analyzing forex:', err);
      setError('An error occurred while analyzing the forex data. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>
        Forex Analysis
      </Typography>
      
      <Typography variant="body1" color="textSecondary" paragraph>
        Get AI-powered forex analysis with real-time market data using MCP (Model Context Protocol).
      </Typography>
      
      <Paper elevation={2} sx={{ p: 3, mb: 4 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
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
            
            <Grid item xs={12} md={4}>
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
            
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel id="llm-provider-label">AI Model</InputLabel>
                <Select
                  labelId="llm-provider-label"
                  id="llm-provider"
                  value={llmProvider}
                  label="AI Model"
                  onChange={handleLlmProviderChange}
                >
                  {llmProviders.map((provider) => (
                    <MenuItem key={provider.value} value={provider.value}>
                      {provider.label}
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
                endIcon={<SendIcon />}
                disabled={loading}
              >
                Analyze Forex Data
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
      
      {loading && <Loading message="Analyzing forex data, please wait..." />}
      
      {result && !loading && (
        <Box mt={4}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>
              Analysis Result
            </Typography>
            
            <Typography variant="subtitle1" color="primary">
              {result.baseCurrency}/{result.quoteCurrency} - {new Date(result.timestamp).toLocaleString()}
            </Typography>
            
            <Divider sx={{ my: 2 }} />
            
            <Typography variant="body1" component="div" sx={{ whiteSpace: 'pre-line' }}>
              {result.response}
            </Typography>
          </Paper>
          
          {/* Display chart if data is available */}
          {result.currentRate && (
            <ForexChart 
              data={{
                data: result.currentRate,
                historical: result.historicalData
              }}
              baseCurrency={result.baseCurrency}
              quoteCurrency={result.quoteCurrency}
            />
          )}
        </Box>
      )}
    </>
  );
};

export default DirectIntegration;