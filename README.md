# zanx402-example

基于 `@zan_team/x402` SDK 的可运行示例工程，覆盖 Discovery、Credits、JSON-RPC 和一键 Bootstrap 流程。

参考实现思路来自 QuickNode 官方 x402 示例仓库：  
[quiknode-labs/qn-x402-examples](https://github.com/quiknode-labs/qn-x402-examples)

## 功能说明

- `start:bootstrap`：串行执行健康检查、网络/套餐发现、余额查询、RPC 调用
- `start:discovery`：查询 `health/providers/networks/bundles/capability`
- `start:credits`：查询余额、购买额度、查看最近使用记录
- `start:jsonrpc`：循环调用 `eth_blockNumber` + `eth_gasPrice`

## 目录结构

```text
src/
  bootstrap.ts   # 一键演示入口
  client.ts      # SDK 客户端初始化
  config.ts      # 环境变量解析与校验
  discovery.ts   # 网关发现能力示例
  credits.ts     # 额度管理示例
  jsonrpc.ts     # JSON-RPC 示例
```

## 环境要求

- Node.js >= 18
- 一个可用 EVM 私钥（用于 SIWE 鉴权与支付签名）
- 可访问的 x402 Gateway（默认 `https://x402.zan.top`）

## 快速开始

1) 安装依赖

```bash
npm install
```

2) 准备环境变量

```bash
cp .env.example .env
```

编辑 `.env`，至少填入一种链的私钥，并指定支付网络：

```bash
# EVM 模式
PRIVATE_KEY=0xYOUR_EVM_PRIVATE_KEY
PAYMENT_NETWORK=eip155:84532          # Base Sepolia

# 或 Solana 模式（填写后自动使用 SVM 鉴权/支付）
# SVM_PRIVATE_KEY=YOUR_BASE58_SOLANA_SECRET_KEY
# PAYMENT_NETWORK=solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1  # Solana Devnet
```

3) 运行示例

```bash
npm run start
```

或分别运行：

```bash
npm run start:discovery
npm run start:credits
npm run start:jsonrpc
```

## 环境变量

| 变量名 | 默认值 | 说明 |
|---|---|---|
| `GATEWAY_URL` | `https://x402.zan.top` | x402 网关地址 |
| `PRIVATE_KEY` | - | EVM 私钥（0x 前缀 hex），与 `SVM_PRIVATE_KEY` 二选一 |
| `SVM_PRIVATE_KEY` | - | Solana 私钥（Base58），填写后自动切换 SVM 模式 |
| `PAYMENT_NETWORK` | _(auto)_ | CAIP-2 支付网络，指定用哪条链结算 USDC（见下表） |
| `BUNDLE` | `default` | 自动购额使用的套餐（`default/standard/bulk`） |
| `RPC_ECOSYSTEM` | `eth` | JSON-RPC 生态 |
| `RPC_NETWORK` | `mainnet` | JSON-RPC 网络 |
| `JSONRPC_ITERATIONS` | `3` | JSON-RPC 循环次数 |

### 支持的 PAYMENT_NETWORK 值

| CAIP-2 标识 | 链名称 | 备注 |
|---|---|---|
| `eip155:8453` | Base Mainnet | EVM |
| `eip155:84532` | Base Sepolia | EVM 测试网 |
| `eip155:137` | Polygon Mainnet | EVM |
| `eip155:80002` | Polygon Amoy | EVM 测试网 |
| `solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp` | Solana Mainnet | SVM |
| `solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1` | Solana Devnet | SVM 测试网 |

## 说明

- 示例默认启用 `autoPayment: true` + `preAuth: true`，便于展示「鉴权 + 自动购额 + 重试」完整链路。
- 如需切换为 npm 发版包依赖，可把 `package.json` 中 `@zan_team/x402` 改为具体版本号。