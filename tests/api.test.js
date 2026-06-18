const request = require("supertest");
const app = require("../src/index");

describe("Stellar Invoice API", () => {
  let invoiceId;

  describe("GET /health", () => {
    it("returns 200 with status ok", async () => {
      const res = await request(app).get("/health");
      expect(res.statusCode).toBe(200);
      expect(res.body.data.status).toBe("ok");
    });
  });

  describe("GET /", () => {
    it("returns endpoint list", async () => {
      const res = await request(app).get("/");
      expect(res.statusCode).toBe(200);
      expect(res.body.data.endpoints).toBeInstanceOf(Array);
    });
  });

  describe("POST /invoices", () => {
    it("creates an invoice successfully", async () => {
      const res = await request(app).post("/invoices").send({
        recipientAccount: "GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN",
        amount: "10.00",
        assetCode: "XLM",
        description: "Test invoice",
      });
      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe("pending");
      invoiceId = res.body.data.id;
    });

    it("returns 400 for invalid account ID", async () => {
      const res = await request(app).post("/invoices").send({
        recipientAccount: "INVALID",
        amount: "10.00",
        assetCode: "XLM",
      });
      expect(res.statusCode).toBe(400);
    });

    it("returns 400 for missing amount", async () => {
      const res = await request(app).post("/invoices").send({
        recipientAccount: "GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN",
        assetCode: "XLM",
      });
      expect(res.statusCode).toBe(400);
    });

    it("returns 400 for negative amount", async () => {
      const res = await request(app).post("/invoices").send({
        recipientAccount: "GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN",
        amount: "-5",
        assetCode: "XLM",
      });
      expect(res.statusCode).toBe(400);
    });
  });

  describe("GET /invoices", () => {
    it("returns list of invoices", async () => {
      const res = await request(app).get("/invoices");
      expect(res.statusCode).toBe(200);
      expect(res.body.data).toBeInstanceOf(Array);
    });
  });

  describe("GET /invoices/:id", () => {
    it("returns a single invoice", async () => {
      const res = await request(app).get(`/invoices/${invoiceId}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.data.id).toBe(invoiceId);
    });

    it("returns 404 for unknown invoice", async () => {
      const res = await request(app).get("/invoices/nonexistent-id");
      expect(res.statusCode).toBe(404);
    });
  });

  describe("PATCH /invoices/:id", () => {
    it("updates invoice description", async () => {
      const res = await request(app).patch(`/invoices/${invoiceId}`).send({ description: "Updated description" });
      expect(res.statusCode).toBe(200);
      expect(res.body.data.description).toBe("Updated description");
    });

    it("returns 400 for invalid status", async () => {
      const res = await request(app).patch(`/invoices/${invoiceId}`).send({ status: "invalid" });
      expect(res.statusCode).toBe(400);
    });
  });

  describe("DELETE /invoices/:id", () => {
    it("deletes an invoice", async () => {
      const res = await request(app).delete(`/invoices/${invoiceId}`);
      expect(res.statusCode).toBe(200);
    });

    it("returns 404 after deletion", async () => {
      const res = await request(app).get(`/invoices/${invoiceId}`);
      expect(res.statusCode).toBe(404);
    });
  });
});
