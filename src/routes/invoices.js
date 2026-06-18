const express = require("express");
const router = express.Router();
const { v4: uuidv4 } = require("uuid");
const { server } = require("../config/stellar");
const { validateAccountId, validateRequired, validatePositiveNumber } = require("../utils/validators");
const { createInvoice, getInvoice, updateInvoice, listInvoices, deleteInvoice } = require("../utils/invoiceStore");

/**
 * POST /invoices
 * Create a new payment invoice tied to a Stellar account.
 */
router.post("/", async (req, res, next) => {
  try {
    const { recipientAccount, amount, assetCode, assetIssuer, description, dueDate } = req.body;

    validateAccountId(recipientAccount);
    validateRequired(amount, "amount");
    validatePositiveNumber(amount, "amount");
    validateRequired(assetCode, "assetCode");

    const invoice = createInvoice({
      id: uuidv4(),
      recipientAccount,
      amount: String(amount),
      assetCode: assetCode.toUpperCase(),
      assetIssuer: assetIssuer || null,
      description: description || null,
      dueDate: dueDate || null,
      status: "pending",
      paidTransactionHash: null,
      paidAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    return res.status(201).json({ success: true, data: invoice });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /invoices
 * List all invoices, optionally filtered by recipientAccount.
 */
router.get("/", (req, res, next) => {
  try {
    const { recipientAccount } = req.query;
    if (recipientAccount) validateAccountId(recipientAccount);
    const invoiceList = listInvoices(recipientAccount);
    return res.json({ success: true, data: invoiceList, meta: { count: invoiceList.length } });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /invoices/:id
 * Get a single invoice by ID.
 */
router.get("/:id", (req, res, next) => {
  try {
    const invoice = getInvoice(req.params.id);
    if (!invoice) return res.status(404).json({ success: false, error: { type: "NotFound", message: `Invoice ${req.params.id} not found.` } });
    return res.json({ success: true, data: invoice });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /invoices/:id/verify
 * Verify whether an invoice has been paid by checking the recipient's transaction history on Horizon.
 */
router.get("/:id/verify", async (req, res, next) => {
  try {
    const invoice = getInvoice(req.params.id);
    if (!invoice) return res.status(404).json({ success: false, error: { type: "NotFound", message: `Invoice ${req.params.id} not found.` } });

    if (invoice.status === "paid") {
      return res.json({ success: true, data: { invoice, verified: true, message: "Invoice already marked as paid." } });
    }

    // Fetch recent payments to the recipient account
    const payments = await server.payments().forAccount(invoice.recipientAccount).limit(50).order("desc").call();

    let matchingTx = null;

    for (const payment of payments.records) {
      const isCorrectAsset =
        invoice.assetCode === "XLM"
          ? payment.asset_type === "native"
          : payment.asset_code === invoice.assetCode && payment.asset_issuer === invoice.assetIssuer;

      const isCorrectAmount = parseFloat(payment.amount) >= parseFloat(invoice.amount);
      const isToRecipient = payment.to === invoice.recipientAccount;

      if (isCorrectAsset && isCorrectAmount && isToRecipient) {
        matchingTx = payment;
        break;
      }
    }

    if (matchingTx) {
      const updated = updateInvoice(invoice.id, {
        status: "paid",
        paidTransactionHash: matchingTx.transaction_hash,
        paidAt: matchingTx.created_at,
      });
      return res.json({
        success: true,
        data: {
          invoice: updated,
          verified: true,
          message: "Payment found and invoice marked as paid.",
          transaction: {
            hash: matchingTx.transaction_hash,
            amount: matchingTx.amount,
            paidAt: matchingTx.created_at,
          },
        },
      });
    }

    return res.json({
      success: true,
      data: {
        invoice,
        verified: false,
        message: "No matching payment found yet.",
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /invoices/:id
 * Update an invoice's description, dueDate, or mark it cancelled.
 */
router.patch("/:id", (req, res, next) => {
  try {
    const invoice = getInvoice(req.params.id);
    if (!invoice) return res.status(404).json({ success: false, error: { type: "NotFound", message: `Invoice ${req.params.id} not found.` } });
    if (invoice.status === "paid") {
      return res.status(400).json({ success: false, error: { type: "ValidationError", message: "Cannot update a paid invoice." } });
    }

    const { description, dueDate, status } = req.body;
    const allowedStatuses = ["pending", "cancelled"];
    if (status && !allowedStatuses.includes(status)) {
      throw Object.assign(new Error(`Status must be one of: ${allowedStatuses.join(", ")}.`), { isValidation: true });
    }

    const updated = updateInvoice(invoice.id, {
      ...(description !== undefined && { description }),
      ...(dueDate !== undefined && { dueDate }),
      ...(status !== undefined && { status }),
    });

    return res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /invoices/:id
 * Delete an invoice by ID.
 */
router.delete("/:id", (req, res, next) => {
  try {
    const invoice = getInvoice(req.params.id);
    if (!invoice) return res.status(404).json({ success: false, error: { type: "NotFound", message: `Invoice ${req.params.id} not found.` } });
    deleteInvoice(req.params.id);
    return res.json({ success: true, data: { message: `Invoice ${req.params.id} deleted.` } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
