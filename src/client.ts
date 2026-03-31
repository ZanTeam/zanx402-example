import { createX402Client } from '@zan_team/x402';
import { loadConfig } from './config.js';

export async function buildClient() {
  const config = loadConfig();

  console.log(`chain type : ${config.chainType}`);
  console.log(`payment net: ${config.paymentNetwork ?? '(auto — use first option from 402)'}`);
  console.log(`gateway    : ${config.gatewayUrl}`);
  console.log();

  const client = await createX402Client({
    gatewayUrl: config.gatewayUrl,
    chainType: config.chainType,
    privateKey: config.privateKey,
    svmPrivateKey: config.svmPrivateKey,
    paymentNetwork: config.paymentNetwork,
    autoPayment: true,
    preAuth: true,
    defaultBundle: config.defaultBundle,
  });
  return { client, config };
}
