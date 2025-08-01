// src/components/CommodityChart.tsx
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

interface PriceData {
  time: string;
  value: number;
}

interface HistoricalData {
  prices: PriceData[];
  period: string;
}

interface CurrentPriceData {
  price: number;
  bid?: number;
  ask?: number;
  time: string;
  unit: string;
}

interface CommodityChartProps {
  data: {
    current: CurrentPriceData;
    historical?: HistoricalData;
  };
  commodityName: string;
}

const CommodityChart: React.FC<CommodityChartProps> = ({ data, commodityName }) => {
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
          No historical data available for {commodityName}
        </Typography>
      </Paper>
    );
  }

  // Format the data for the chart
  const chartData = data.historical.prices.map(price => ({
    time: new Date(price.time).toLocaleDateString(),
    price: price.value
  }));

  // Take only the last 30 points for better visualization
  const displayData = chartData.slice(-30);

  return (
    <Paper sx={{ p: 3, mt: 3 }}>
      <Typography variant="h6" gutterBottom>
        {commodityName} Historical Chart
      </Typography>
      
      <Box sx={{ height: 300 }}>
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
              dataKey="price"
              stroke="#1976d2"
              name="Price"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </Box>
      
      <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mt: 2 }}>
        Current Price: {data.current.price.toFixed(5)} {data.current.unit}
        {data.current.bid && data.current.ask ? ` (Bid: ${data.current.bid.toFixed(5)}, Ask: ${data.current.ask.toFixed(5)})` : ''}
      </Typography>
    </Paper>
  );
};

export default CommodityChart;