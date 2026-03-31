import { PaymentRejectedError, InsufficientFundsError, X402Error } from '@zan_team/x402';
import { buildClient } from './client.js';

async function main() {
  const { client, config } = await buildClient();
  const { rpcEcosystem, rpcNetwork, jsonrpcIterations } = config;

  console.log('== JSON-RPC Demo ==');
  console.log(`target: ${rpcEcosystem}/${rpcNetwork}\n`);

  try {
    for (let i = 1; i <= jsonrpcIterations; i += 1) {
      const blockNumber = await client.call<string>(rpcEcosystem, rpcNetwork, 'eth_blockNumber');
      const gasPrice = await client.call<string>(rpcEcosystem, rpcNetwork, 'eth_gasPrice');
      console.log(
        `[${i}/${jsonrpcIterations}] block=${blockNumber.result} gasPrice=${gasPrice.result}` +
          (blockNumber.traceId ? ` traceId=${blockNumber.traceId}` : ''),
      );
    }
  } catch (err) {
    if (err instanceof PaymentRejectedError || err instanceof InsufficientFundsError) {
      const balance = await client.getBalance();
      console.error('\n⚠ Payment failed:', err.message);
      if (err instanceof X402Error && err.traceId) console.error(`  traceId : ${err.traceId}`);
      console.error(`  wallet  : ${balance.wallet}`);
      console.error(`  network : ${config.paymentNetwork ?? '(auto)'}`);
      console.error(`  Please fund your wallet with USDC on the payment chain.`);
      console.error(`  Faucet  : https://faucet.circle.com\n`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

main().catch((error) => {
  console.error('JSON-RPC demo failed:', error);
  process.exitCode = 1;
});
