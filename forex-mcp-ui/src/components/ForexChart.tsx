import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { Box, Typography, Paper } from '@mui/material';
import { PricePoint, CurrentRateData, HistoricalData } from '../services/api';

interface ForexChartProps {
  data: {
    data?: CurrentRateData;
    historical?: HistoricalData;
  };
  baseCurrency: string;
  quoteCurrency: string;
}

const ForexChart: React.FC<ForexChartProps> = ({ data, baseCurrency, quoteCurrency }) => {
  // If no data is provided, show a message
  if (!data || !data.historical || !data.historical.prices || data.historical.prices.length === 0) {
    return (
      <Paper 
        sx={{ 
          p: 3, 
          mt: 3, 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center',
          height: 300
        }}
      >
        <Typography variant="body1" color="textSecondary">
          No historical data available
        </Typography>
      </Paper>
    );
  }

  // Format the data for the chart
  const chartData = data.historical.prices.map(price => ({
    time: new Date(price.time).toLocaleDateString(),
    bid: price.bid,
    ask: price.ask
  }));

  // Take only the last 30 points for better visualization
  const displayData = chartData.slice(-30);

  return (
    <Paper sx={{ p: 3, mt: 3 }}>
      <Typography variant="h6" gutterBottom>
        {baseCurrency}/{quoteCurrency} Historical Chart
      </Typography>
      
      <Box sx={{ height: 300 }} className="forex-chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={displayData}
            margin={{
              top: 5,
              right: 30,
              left: 20,
              bottom: 5,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="time" 
              padding={{ left: 10, right: 10 }}
              tick={{ fontSize: 12 }}
            />
            <YAxis 
              domain={['auto', 'auto']}
              tick={{ fontSize: 12 }}
            />
            <Tooltip
              formatter={(value: number) => [value.toFixed(5), '']}
              labelFormatter={(label: string) => `Date: ${label}`}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="bid"
              stroke="#1976d2"
              name="Bid"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 5 }}
            />
            <Line
              type="monotone"
              dataKey="ask"
              stroke="#9c27b0"
              name="Ask"
              strokeWidth={1}
              dot={false}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </Box>
      
      {data.data && (
        <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mt: 2 }}>
          Current Price: Bid {data.data.bid.toFixed(5)} / Ask {data.data.ask.toFixed(5)}
        </Typography>
      )}
    </Paper>
  );
};

export default ForexChart;