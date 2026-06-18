# Stellar Invoice API 🧾

> A developer REST API for generating, tracking, and verifying Stellar payment invoices on the Stellar blockchain.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![Stellar](https://img.shields.io/badge/Stellar-SDK-blue)](https://stellar.org)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

Stellar Invoice API enables developers to create payment invoices tied to Stellar accounts, verify when they've been paid directly on the blockchain, and manage their full invoice lifecycle — all through a clean REST API built with Express.js and the official Stellar SDK.

---

## ✨ Features

- 🧾 **Invoice Creation** — Create payment invoices for any Stellar asset (XLM or custom tokens)
- ✅ **On-chain Verification** — Automatically verify payment by checking Horizon transaction history
- 📋 **Invoice Management** — List, update, and cancel invoices
- 🔒 **Production-ready** — Rate limiting, helmet security headers, centralised error handling
- ✅ **Tested** — Jest test suite included

---

## 🚀 Getting Started

### Prerequisites
- Node.js >= 18
- npm >= 9

### Installation

```bash
git clone https://github.com/your-org/stellar-invoice-api.git
cd stellar-invoice-api
npm install
cp .env.example .env
```

### Configuration

```env
STELLAR_NETWORK=testnet
PORT=3001
```

### Run

```bash
npm run dev   # Development
npm start     # Production
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Service health check |
| POST | `/invoices` | Create a new invoice |
| GET | `/invoices` | List all invoices |
| GET | `/invoices/:id` | Get a single invoice |
| GET | `/invoices/:id/verify` | Verify payment on Horizon |
| PATCH | `/invoices/:id` | Update an invoice |
| DELETE | `/invoices/:id` | Delete an invoice |

---

## 📝 Usage Examples

### Create an Invoice

```bash
curl -X POST http://localhost:3001/invoices \
  -H "Content-Type: application/json" \
  -d '{
    "recipientAccount": "GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN",
    "amount": "10.00",
    "assetCode": "XLM",
    "description": "Freelance payment - Invoice #001",
    "dueDate": "2024-12-31"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid-here",
    "recipientAccount": "GAAZI4...",
    "amount": "10.00",
    "assetCode": "XLM",
    "status": "pending",
    "createdAt": "2024-07-01T12:00:00.000Z"
  }
}
```

### Verify Payment

```bash
curl http://localhost:3001/invoices/uuid-here/verify
```

**Response (paid):**
```json
{
  "success": true,
  "data": {
    "verified": true,
    "message": "Payment found and invoice marked as paid.",
    "transaction": {
      "hash": "abc123...",
      "amount": "10.0000000",
      "paidAt": "2024-07-01T13:00:00Z"
    }
  }
}
```

---

## 🧪 Running Tests

```bash
npm test
```

---

## 🤝 Contributing

Contributions are welcome! This project participates in **[GrantFox](https://contribute.grantfox.xyz/)** — you can earn USDC rewards for solving open issues.

Please read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting a PR.

---

## 📁 Project Structure

```
stellar-invoice-api/
├── src/
│   ├── config/
│   │   └── stellar.js        # Stellar SDK setup
│   ├── middleware/
│   │   └── errorHandler.js   # Centralised error handling
│   ├── routes/
│   │   └── invoices.js       # Invoice endpoints
│   ├── utils/
│   │   ├── invoiceStore.js   # In-memory invoice storage
│   │   └── validators.js     # Input validation
│   └── index.js              # App entry point
├── tests/
│   └── api.test.js
├── .env.example
├── package.json
└── README.md
```

---

## 🌐 Stellar Resources

- [Stellar Developers Portal](https://developers.stellar.org)
- [Stellar JavaScript SDK](https://github.com/stellar/js-stellar-sdk)
- [Horizon API Reference](https://developers.stellar.org/api/horizon)
- [GrantFox Platform](https://contribute.grantfox.xyz/)

---

## 📄 License

[MIT](LICENSE)
