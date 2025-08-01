// src/components/CommodityIntegration.tsx
import React, { useState, useEffect } from 'react';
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
import { analyzeCommodity } from '../services/api';
import Loading from './Loading';
import CommodityChart from './CommodityChat';

// Commodity types
const commodityTypes = [
  { code: 'WTI', name: 'WTI Crude Oil' },
  { code: 'BRENT', name: 'Brent Crude Oil' },
  { code: 'NATURAL_GAS', name: 'Natural Gas' },
  { code: 'COPPER', name: 'Copper' },
  { code: 'ALUMINUM', name: 'Aluminum' },
  { code: 'GOLD', name: 'Gold' },
  { code: 'SILVER', name: 'Silver' },
  { code: 'WHEAT', name: 'Wheat' },
  { code: 'CORN', name: 'Corn' },
  { code: 'COTTON', name: 'Cotton' },
  { code: 'SUGAR', name: 'Sugar' },
  { code: 'COFFEE', name: 'Coffee' }
];

// Interval options
const intervals = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' }
];

// LLM provider options
const llmProviders = [
  { value: 'openai', label: 'OpenAI (GPT-4)' },
  { value: 'claude', label: 'Anthropic (Claude)' }
];

interface AnalysisResult {
  commodityType: string;
  commodityName: string;
  query: string;
  response: string;
  currentPrice: {
    price: number;
    bid?: number;
    ask?: number;
    time: string;
    unit: string;
  };
  historicalData?: {
    prices: Array<{time: string, value: number}>;
    period: string;
  };
  timestamp: string;
}

const CommodityIntegration: React.FC = () => {
  // Form state
  const [commodityType, setCommodityType] = useState<string>('WTI');
  const [interval, setInterval] = useState<string>('daily');
  const [query, setQuery] = useState<string>('');
  const [llmProvider, setLlmProvider] = useState<string>('claude');
  
  // Response state
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  
  const handleCommodityTypeChange = (event: SelectChangeEvent) => {
    setCommodityType(event.target.value);
  };
  
  const handleIntervalChange = (event: SelectChangeEvent) => {
    setInterval(event.target.value);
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
      setError('Please enter a commodity analysis question');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      const data = await analyzeCommodity(commodityType, interval, query, llmProvider);
      setResult(data);
    } catch (err) {
      console.error('Error analyzing commodity:', err);
      setError('An error occurred while analyzing the commodity data. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>
        Commodity Analysis
      </Typography>
      
      <Typography variant="body1" color="textSecondary" paragraph>
        Get AI-powered commodity analysis with real-time market data using MCP (Model Context Protocol).
      </Typography>
      
      <Paper elevation={2} sx={{ p: 3, mb: 4 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel id="commodity-type-label">Commodity</InputLabel>
                <Select
                  labelId="commodity-type-label"
                  id="commodity-type"
                  value={commodityType}
                  label="Commodity"
                  onChange={handleCommodityTypeChange}
                >
                  {commodityTypes.map((commodity) => (
                    <MenuItem key={commodity.code} value={commodity.code}>
                      {commodity.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel id="interval-label">Timeframe</InputLabel>
                <Select
                  labelId="interval-label"
                  id="interval"
                  value={interval}
                  label="Timeframe"
                  onChange={handleIntervalChange}
                >
                  {intervals.map((interval) => (
                    <MenuItem key={interval.value} value={interval.value}>
                      {interval.label}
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
                label="Your Commodity Analysis Question"
                placeholder="e.g., What is the current trend? What factors are affecting prices? Should I buy or sell?"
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
                Analyze Commodity Data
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
      
      {loading && <Loading message="Analyzing commodity data, please wait..." />}
      
      {result && !loading && (
        <Box mt={4}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>
              Analysis Result
            </Typography>
            
            <Typography variant="subtitle1" color="primary">
              {result.commodityName} - {new Date(result.timestamp).toLocaleString()}
            </Typography>
            
            <Divider sx={{ my: 2 }} />
            
            <Typography variant="body1" component="div" sx={{ whiteSpace: 'pre-line' }}>
              {result.response}
            </Typography>
          </Paper>
          
          {/* Display chart if data is available */}
          {result.currentPrice && (
            <CommodityChart 
              data={{
                current: result.currentPrice,
                historical: result.historicalData
              }}
              commodityName={result.commodityName}
            />
          )}
        </Box>
      )}
    </>
  );
};

export default CommodityIntegration;