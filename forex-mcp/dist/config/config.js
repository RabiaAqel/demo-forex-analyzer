"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
exports.validateConfig = validateConfig;
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
// Load environment variables
dotenv_1.default.config({ path: path_1.default.resolve(__dirname, '../../.env') });
exports.config = {
    alphaVantage: {
        apiKey: process.env.ALPHA_VANTAGE_API_KEY || '',
        baseUrl: 'https://www.alphavantage.co/query'
    },
    app: {
        port: parseInt(process.env.PORT || '3002', 10)
    }
};
function validateConfig() {
    if (!exports.config.alphaVantage.apiKey) {
        throw new Error('ALPHA_VANTAGE_API_KEY is required in .env file');
    }
    return true;
}
