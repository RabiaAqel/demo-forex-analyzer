// src/components/CommodityManualCopyPaste.tsx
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
import { getCommodityMCPContext } from '../services/api';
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

interface MCPContextResponse {
  mcpFormattedMessage: string;
  rawData: {
    currentPrice: {
      price: number;
      bid?: number;
      ask?: number;
      time: string;
      unit: string;
    };
    historical?: {
      prices: Array<{time: string, value: number}>;
      period: string;
    };
  };
}

const CommodityManualCopyPaste: React.FC = () => {
  // Form state
  const [commodityType, setCommodityType] = useState<string>('WTI');
  const [interval, setInterval] = useState<string>('daily');
  const [query, setQuery] = useState<string>('');
  
  // Response state
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [mcpContext, setMcpContext] = useState<string | null>(null);
  const [contextResponse, setContextResponse] = useState<MCPContextResponse | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  
  const handleCommodityTypeChange = (event: SelectChangeEvent) => {
    setCommodityType(event.target.value);
  };
  
  const handleIntervalChange = (event: SelectChangeEvent) => {
    setInterval(event.target.value);
  };
  
  const handleQueryChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
  };
  
  const handleGenerateContext = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!query.trim()) {
      setError('Please enter a commodity analysis question');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      setCopied(false);
      
      const response = await getCommodityMCPContext(commodityType, interval, query);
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
  
  // Find the commodity name for display
  const getCommodityName = (code: string) => {
    const commodity = commodityTypes.find(c => c.code === code);
    return commodity ? commodity.name : code;
  };
  
  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>
        Generate Commodity MCP Context
      </Typography>
      
      <Typography variant="body1" color="textSecondary" paragraph>
        Generate Model Context Protocol (MCP) formatted context for commodity data that you can copy and paste into ChatGPT or other LLMs.
      </Typography>
      
      <Paper elevation={2} sx={{ p: 3, mb: 4 }}>
        <form onSubmit={handleGenerateContext}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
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
            
            <Grid item xs={12} md={6}>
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
                    Ask additional questions about the commodity data
                  </Typography>
                </li>
              </ol>
            </Box>
          </Paper>
          
          {/* Display chart if data is available */}
          {contextResponse && contextResponse.rawData && (
            <CommodityChart 
              data={{
                current: {
                  price: contextResponse.rawData.currentPrice.price,
                  bid: contextResponse.rawData.currentPrice.bid,
                  ask: contextResponse.rawData.currentPrice.ask,
                  time: contextResponse.rawData.currentPrice.time,
                  unit: contextResponse.rawData.currentPrice.unit
                },
                historical: contextResponse.rawData.historical
              }}
              commodityName={getCommodityName(commodityType)}
            />
          )}
        </Box>
      )}
    </>
  );
};

export default CommodityManualCopyPaste;