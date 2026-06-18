require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const errorHandler = require("./middleware/errorHandler");
const invoicesRouter = require("./routes/invoices");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

app.get("/health", (req, res) => {
  res.json({
    success: true,
    data: {
      status: "ok",
      service: "Stellar Invoice API",
      version: require("../package.json").version,
      network: process.env.STELLAR_NETWORK || "testnet",
    },
  });
});

app.use("/invoices", invoicesRouter);

app.get("/", (req, res) => {
  res.json({
    success: true,
    data: {
      name: "Stellar Invoice API",
      description: "Generate, track, and verify Stellar payment invoices on the Stellar blockchain.",
      version: require("../package.json").version,
      network: process.env.STELLAR_NETWORK || "testnet",
      endpoints: [
        { method: "GET",    path: "/health",               description: "Service health check" },
        { method: "POST",   path: "/invoices",             description: "Create a new payment invoice" },
        { method: "GET",    path: "/invoices",             description: "List all invoices" },
        { method: "GET",    path: "/invoices/:id",         description: "Get a single invoice by ID" },
        { method: "GET",    path: "/invoices/:id/verify",  description: "Verify payment status on Horizon" },
        { method: "PATCH",  path: "/invoices/:id",         description: "Update an invoice" },
        { method: "DELETE", path: "/invoices/:id",         description: "Delete an invoice" },
      ],
    },
  });
});

app.use((req, res) => {
  res.status(404).json({ success: false, error: { type: "NotFound", message: `Route ${req.method} ${req.path} not found.` } });
});

app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`\n🧾 Stellar Invoice API running on port ${PORT}`);
    console.log(`🌐 Network : ${process.env.STELLAR_NETWORK || "testnet"}`);
    console.log(`📖 Docs    : http://localhost:${PORT}/\n`);
  });
}

module.exports = app;
