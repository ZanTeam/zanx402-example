import { PaymentRejectedError, InsufficientFundsError, X402Error } from '@zan_team/x402';
import { buildClient } from './client.js';

async function main() {
  const { client, config } = await buildClient();

  console.log('== Credits Demo ==');
  const before = await client.getBalance();
  console.log('balance.before:', before);

  console.log(`\nTry purchase bundle: ${config.defaultBundle}`);
  try {
    const purchase = await client.purchaseCredits(config.defaultBundle);
    console.log('purchase.result:', purchase);
  } catch (err) {
    if (err instanceof PaymentRejectedError || err instanceof InsufficientFundsError) {
      console.error('\n⚠ Purchase failed:', err.message);
      if (err instanceof X402Error && err.traceId) console.error(`  traceId : ${err.traceId}`);
      console.error(`  wallet  : ${before.wallet}`);
      console.error(`  network : ${config.paymentNetwork ?? '(auto)'}`);
      console.error(`  Please fund your wallet with USDC on the payment chain.`);
      console.error(`  Faucet  : https://faucet.circle.com\n`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }

  const after = await client.getBalance();
  console.log('balance.after:', after);

  const usage = await client.getUsage({ limit: 5 });
  console.log(`\nlatest usage records: ${usage.records.length}/${usage.total}`);
  for (const record of usage.records) {
    console.log(
      `- ${record.createdAt} ${record.methodName} status=${record.responseStatus} cost=${record.creditCost}`,
    );
  }
}

main().catch((error) => {
  console.error('Credits demo failed:', error);
  process.exitCode = 1;
});
