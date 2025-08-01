"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContextType = exports.ContextPriority = void 0;
// Priority levels for context information
var ContextPriority;
(function (ContextPriority) {
    ContextPriority["CRITICAL"] = "critical";
    ContextPriority["HIGH"] = "high";
    ContextPriority["MEDIUM"] = "medium";
    ContextPriority["LOW"] = "low";
    ContextPriority["BACKGROUND"] = "background"; // Just for context (e.g., general market conditions)
})(ContextPriority || (exports.ContextPriority = ContextPriority = {}));
// Types of context we can provide
var ContextType;
(function (ContextType) {
    ContextType["PRICE_DATA"] = "price_data";
    ContextType["TECHNICAL_INDICATOR"] = "technical";
    ContextType["MARKET_NEWS"] = "news";
    ContextType["USER_PROFILE"] = "user_profile";
    ContextType["EXPERT_KNOWLEDGE"] = "expert_knowledge"; // Trading rules and patterns
})(ContextType || (exports.ContextType = ContextType = {}));
