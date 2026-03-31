import { InsufficientCreditsError, PaymentRejectedError, InsufficientFundsError, X402Error } from '@zan_team/x402';
import { buildClient } from './client.js';

function logTraceId(err: unknown): void {
  if (err instanceof X402Error && err.traceId) {
    console.error(`  traceId : ${err.traceId}`);
  }
}

async function main() {
  console.log('== zanx402-sdk bootstrap demo ==\n');

  const { client, config } = await buildClient();

  // ── 1. Discovery ────────────────────────────────────────────
  console.log('── Discovery ──');
  const [health, networks, bundles] = await Promise.all([
    client.health(),
    client.listNetworks(),
    client.listBundles(),
  ]);
  console.log('health:', health);
  console.log('networks.count:', networks.networks.length);
  console.log('bundles:', bundles.bundles.map((b) => `${b.name}:${b.credits}`).join(', '));
  console.log();

  // ── 2. Balance ──────────────────────────────────────────────
  console.log('── Balance ──');
  const balance = await client.getBalance();
  console.log('balance:', balance);
  console.log();

  // ── 3. JSON-RPC (auto-purchase when 402) ────────────────────
  console.log('── JSON-RPC ──');
  console.log(`target: ${config.rpcEcosystem}/${config.rpcNetwork}`);
  console.log('(autoPayment=true — will auto-purchase credits if 402 is received)\n');

  try {
    const block = await client.call<string>(config.rpcEcosystem, config.rpcNetwork, 'eth_blockNumber');
    console.log('latest block:', block.result);
    if (block.traceId) console.log('traceId  :', block.traceId);

    // ── 4. Post-call balance ──────────────────────────────────
    console.log('\n── Balance (after RPC) ──');
    const afterBalance = await client.getBalance();
    console.log('balance:', afterBalance);
  } catch (err) {
    if (err instanceof PaymentRejectedError || err instanceof InsufficientFundsError) {
      console.error('\n⚠ Payment failed:', err.message);
      logTraceId(err);
      if (err instanceof X402Error && err.details) {
        console.error('  response:', JSON.stringify(err.details, null, 2));
      }
      console.error('\n╔════════════════════════════════════════════════════════════╗');
      console.error('║  Your wallet does not have enough USDC on the payment     ║');
      console.error('║  chain to purchase credits.                                ║');
      console.error('╚════════════════════════════════════════════════════════════╝');
      console.error(`\n  wallet  : ${balance.wallet}`);
      console.error(`  network : ${config.paymentNetwork ?? '(auto)'}`);
      console.error(`\n  How to fix:`);
      console.error(`  1. Get testnet USDC from https://faucet.circle.com`);
      console.error(`  2. Send USDC to the wallet address above on the payment chain`);
      console.error(`  3. Re-run: npm run start\n`);
      process.exitCode = 1;
      return;
    }
    if (err instanceof InsufficientCreditsError) {
      console.error('\n⚠ Insufficient credits and auto-purchase did not complete.');
      console.error(`  required: ${err.required}, balance: ${err.balance}`);
      logTraceId(err);
      process.exitCode = 1;
      return;
    }
    throw err;
  }

  console.log('\nAll demos finished.');
}

main().catch((error) => {
  console.error('Bootstrap demo failed:', error);
  process.exitCode = 1;
});
