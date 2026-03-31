import 'dotenv/config';
import type { BundleType, ChainType } from '@zan_team/x402';

const DEFAULT_GATEWAY_URL = 'https://x402.zan.top';
const DEFAULT_BUNDLE: BundleType = 'default';
const DEFAULT_RPC_ECOSYSTEM = 'eth';
const DEFAULT_RPC_NETWORK = 'mainnet';

function readOptionalEnv(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value && value.length > 0 ? value : undefined;
}

function readBundleEnv(name: string, fallback: BundleType): BundleType {
  const value = process.env[name]?.trim();
  if (!value) return fallback;
  if (value === 'default' || value === 'standard' || value === 'bulk') {
    return value;
  }
  throw new Error(`Invalid ${name}: ${value}. Allowed: default | standard | bulk`);
}

function readPositiveIntEnv(name: string, fallback: number): number {
  const raw = process.env[name]?.trim();
  if (!raw) return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`Invalid ${name}: ${raw}. It must be a positive integer.`);
  }
  return value;
}

export interface DemoConfig {
  gatewayUrl: string;
  chainType: ChainType;
  /** EVM hex private key — present when chainType === 'EVM' */
  privateKey?: `0x${string}`;
  /** Solana Base58 secret key — present when chainType === 'SVM' */
  svmPrivateKey?: string;
  /** CAIP-2 payment network, e.g. "eip155:84532" or "solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1" */
  paymentNetwork?: string;
  defaultBundle: BundleType;
  rpcEcosystem: string;
  rpcNetwork: string;
  jsonrpcIterations: number;
}

export function loadConfig(): DemoConfig {
  const evmKey = readOptionalEnv('PRIVATE_KEY');
  const svmKey = readOptionalEnv('SVM_PRIVATE_KEY');

  if (!evmKey && !svmKey) {
    throw new Error(
      'Missing credentials: set PRIVATE_KEY (EVM, 0x-prefixed hex) or SVM_PRIVATE_KEY (Solana, Base58) in .env',
    );
  }

  const chainType: ChainType = svmKey ? 'SVM' : 'EVM';

  if (chainType === 'EVM' && evmKey && !evmKey.startsWith('0x')) {
    throw new Error('PRIVATE_KEY must start with 0x');
  }

  const paymentNetwork = readOptionalEnv('PAYMENT_NETWORK');

  return {
    gatewayUrl: process.env.GATEWAY_URL?.trim() || DEFAULT_GATEWAY_URL,
    chainType,
    privateKey: chainType === 'EVM' ? (evmKey as `0x${string}`) : undefined,
    svmPrivateKey: chainType === 'SVM' ? svmKey : undefined,
    paymentNetwork,
    defaultBundle: readBundleEnv('BUNDLE', DEFAULT_BUNDLE),
    rpcEcosystem: process.env.RPC_ECOSYSTEM?.trim() || DEFAULT_RPC_ECOSYSTEM,
    rpcNetwork: process.env.RPC_NETWORK?.trim() || DEFAULT_RPC_NETWORK,
    jsonrpcIterations: readPositiveIntEnv('JSONRPC_ITERATIONS', 3),
  };
}
