/**
 * In-memory invoice store.
 * In production this would be replaced with a database.
 */
const invoices = new Map();

function createInvoice(invoice) {
  invoices.set(invoice.id, invoice);
  return invoice;
}

function getInvoice(id) {
  return invoices.get(id) || null;
}

function updateInvoice(id, updates) {
  const invoice = invoices.get(id);
  if (!invoice) return null;
  const updated = { ...invoice, ...updates, updatedAt: new Date().toISOString() };
  invoices.set(id, updated);
  return updated;
}

function listInvoices(recipientId) {
  const all = Array.from(invoices.values());
  if (recipientId) return all.filter((inv) => inv.recipientAccount === recipientId);
  return all;
}

function deleteInvoice(id) {
  return invoices.delete(id);
}

module.exports = { createInvoice, getInvoice, updateInvoice, listInvoices, deleteInvoice };
