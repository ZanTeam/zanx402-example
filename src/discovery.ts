import { buildClient } from './client.js';

async function main() {
  const { client } = await buildClient();

  console.log('== Discovery Demo ==');
  const health = await client.health();
  console.log('health:', health);

  const providers = await client.listProviders();
  console.log('providers.count:', providers.providers.length);
  for (const provider of providers.providers.slice(0, 5)) {
    console.log(`- ${provider.id} | ${provider.type} | routes=${provider.routes.length}`);
  }

  const networks = await client.listNetworks();
  console.log('networks.count:', networks.networks.length);
  for (const network of networks.networks.slice(0, 8)) {
    console.log(`- ${network.ecosystem}/${network.network} -> ${network.providerId}`);
  }

  const bundles = await client.listBundles();
  console.log('bundles:', bundles.bundles);

  const capability = await client.getX402Capability();
  console.log('x402 capability:', {
    name: capability.name,
    version: capability.version,
    endpoints: capability.endpoints.length,
  });
}

main().catch((error) => {
  console.error('Discovery demo failed:', error);
  process.exitCode = 1;
});
