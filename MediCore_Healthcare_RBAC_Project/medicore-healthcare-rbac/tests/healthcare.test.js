const request = require("supertest");
const app = require("../src/app");
const { SECRET } = require("../src/middleware/auth");
const jwt = require("jsonwebtoken");
const token = (sub, role, patientId = null) => jwt.sign({ sub, name: "Test User", role, patientId }, SECRET, { expiresIn: "1h" });
const auth = t => ({ Authorization: `Bearer ${t}` });

describe("MediCore role-based access control", () => {
  test("patient can view own record but clinical details are not leaked", async () => {
    const res = await request(app).get("/api/patients/p-100").set(auth(token("u-pat-1", "patient", "p-100")));
    expect(res.status).toBe(200);
    expect(res.body.id).toBe("p-100");
    expect(res.body.diagnosis).toBeUndefined();
  });
  test("patient cannot access another patient's record", async () => {
    const res = await request(app).get("/api/patients/p-200").set(auth(token("u-pat-1", "patient", "p-100")));
    expect(res.status).toBe(403);
  });
  test("clinician can view assigned clinical record", async () => {
    const res = await request(app).get("/api/patients/p-100").set(auth(token("u-doc-1", "clinician")));
    expect(res.status).toBe(200);
    expect(res.body.diagnosis).toBeDefined();
  });
  test("receptionist sees demographics but not clinical notes", async () => {
    const res = await request(app).get("/api/patients/p-100").set(auth(token("u-rec-1", "receptionist")));
    expect(res.status).toBe(200);
    expect(res.body.diagnosis).toBeUndefined();
    expect(res.body.allergies).toBeUndefined();
  });
  test("billing user cannot read lab results", async () => {
    const res = await request(app).get("/api/lab-results").set(auth(token("u-bill-1", "billing")));
    expect(res.status).toBe(403);
  });
  test("unauthenticated request is rejected", async () => {
    const res = await request(app).get("/api/invoices");
    expect(res.status).toBe(401);
  });
  test("invalid appointment input returns safe validation error", async () => {
    const res = await request(app).post("/api/appointments").set(auth(token("u-rec-1", "receptionist"))).send({ patientId: "x", date: "tomorrow" });
    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
    expect(res.text).not.toMatch(/stack| at \w+\s+\(/i);
  });
  test("admin can list users without password fields", async () => {
    const res = await request(app).get("/api/admin/users").set(auth(token("u-admin-1", "administrator")));
    expect(res.status).toBe(200);
    expect(res.body[0].password).toBeUndefined();
  });
  test("unknown invoice returns controlled 404", async () => {
    const res = await request(app).patch("/api/invoices/not-real/status").set(auth(token("u-bill-1", "billing"))).send({ status: "paid" });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe("Invoice not found.");
  });
});
