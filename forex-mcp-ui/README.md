# Forex & Commodities MCP System

A sophisticated financial market analysis system that leverages the Model Context Protocol (MCP) to provide enhanced market insights using language models like OpenAI's GPT-4 and Anthropic's Claude.

## Features

- **Forex Data Analysis**: Get real-time and historical forex data with AI-powered analysis
- **Commodity Insights**: Analyze a wide range of commodities including:
  - Crude Oil (WTI & Brent)
  - Natural Gas
  - Precious Metals (Gold & Silver)
  - Base Metals (Copper & Aluminum)
  - Agricultural Commodities (Wheat, Corn, Cotton, Sugar, Coffee)
- **Model Context Protocol (MCP)**: Enhanced context structuring for better LLM responses
- **Multiple LLM Options**: Support for both OpenAI (GPT-4) and Anthropic (Claude)
- **Dual Mode Operation**:
  - Direct Analysis: Get instant AI-powered analysis right in the app
  - Copy/Paste Mode: Generate context for external LLM services like ChatGPT

## Architecture

The system follows a modern architecture with:

- TypeScript backend with Express.js
- React frontend with TypeScript and Material UI
- Model Context Protocol for structured context
- Alpha Vantage API integration for market data
- OpenAI and Claude API integrations for analysis

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- API keys for:
  - Alpha Vantage (for market data)
  - OpenAI and/or Claude (for AI analysis)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/forex-mcp-system.git
   cd forex-mcp-system
   ```

2. Install backend dependencies:
   ```bash
   npm install
   ```

3. Install frontend dependencies:
   ```bash
   cd forex-mcp-ui
   npm install
   cd ..
   ```

4. Create a `.env` file in the project root:
   ```
   ALPHA_VANTAGE_API_KEY=your_alpha_vantage_api_key
   OPENAI_API_KEY=your_openai_api_key
   CLAUDE_API_KEY=your_claude_api_key
   PORT=3000
   ```

### Running the Application

1. Start the API server:
   ```bash
   npm run dev
   ```

2. In a new terminal, start the React frontend:
   ```bash
   cd forex-mcp-ui
   npm start
   ```

3. Open your browser and navigate to:
   ```
   http://localhost:3001
   ```

### Docker Deployment

You can also use Docker to deploy the application:

```bash
# Build the Docker image
docker build -t forex-mcp-system .

# Run the container
docker run -p 3000:3000 --env-file .env forex-mcp-system
```

## API Endpoints

### Forex Endpoints

- `POST /api/forex/analyze`: Analyze forex data with LLM
- `POST /api/forex/mcp-context`: Get MCP formatted context for forex data

### Commodity Endpoints

- `POST /api/commodity/analyze`: Analyze commodity data with LLM
- `POST /api/commodity/mcp-context`: Get MCP formatted context for commodity data
- `GET /api/commodity/types`: Get list of supported commodity types

### Utility Endpoints

- `GET /api/health`: Check system health

## How Model Context Protocol (MCP) Works

MCP enhances LLM responses by:

1. Structuring context with explicit types (price data, commodity data, etc.)
2. Prioritizing information based on importance
3. Formatting data consistently for optimal LLM understanding
4. Including historical and real-time data with appropriate context

This results in more accurate, relevant, and insightful market analysis compared to simple prompting with unstructured data.

## Limitations

- Alpha Vantage free tier is limited to 25 API calls per day
- Some commodity data may be delayed based on the data provider
- LLM providers may have their own rate limits and costs

## License

[MIT License](LICENSE)

## Acknowledgements

- Alpha Vantage for providing market data
- OpenAI and Anthropic for their LLM APIs
- The React and TypeScript communities