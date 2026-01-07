import { Request } from 'express';

// User types
export interface User {
  id: string;
  email: string;
  password_hash: string;
  first_name?: string;
  last_name?: string;
  created_at: Date;
  updated_at: Date;
}

export interface UserResponse {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  created_at: Date;
}

export interface RegisterRequest {
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: UserResponse;
  token: string;
}

// Extend Express Request to include user
export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
  };
}

// Portfolio types
export interface Portfolio {
  id: string;
  user_id: string;
  name: string;
  initial_capital: number;
  current_cash: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

// Trade types
export interface Trade {
  id: string;
  portfolio_id: string;
  strategy_id?: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  quantity: number;
  price: number;
  commission: number;
  slippage: number;
  total_cost: number;
  executed_at: Date;
  pnl?: number;
}

// Strategy types
export interface Strategy {
  id: string;
  portfolio_id: string;
  name: string;
  type: 'momentum' | 'mean_reversion' | 'market_making' | 'arbitrage';
  parameters: Record<string, any>;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}