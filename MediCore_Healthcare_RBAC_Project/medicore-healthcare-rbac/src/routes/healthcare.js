const express = require("express");
const { z } = require("zod");
const { patients, appointments, labResults, invoices, users } = require("../data/store");
const { authenticate, allowRoles } = require("../middleware/auth");
const router = express.Router();
router.use(authenticate);

function visiblePatient(req, patientId) {
  if (req.user.role === "administrator") return patients.find(p => p.id === patientId);
  if (req.user.role === "patient" && req.user.patientId === patientId) return patients.find(p => p.id === patientId);
  if (req.user.role === "clinician" && patients.some(p => p.id === patientId && p.assignedClinicianId === req.user.sub)) return patients.find(p => p.id === patientId);
  return null;
}
function safePatient(p, role) {
  if (!p) return null;
  const base = { id: p.id, name: p.name, dob: p.dob, phone: p.phone, email: p.email };
  if (["clinician", "administrator"].includes(role)) return { ...base, address: p.address, allergies: p.allergies, diagnosis: p.diagnosis, notes: p.notes };
  return base;
}

// Patient directory: receptionist sees demographics only; clinicians see assigned records; admin can audit all.
router.get("/patients", allowRoles("patient", "clinician", "receptionist", "administrator"), (req, res) => {
  let list = patients;
  if (req.user.role === "patient") list = patients.filter(p => p.id === req.user.patientId);
  if (req.user.role === "clinician") list = patients.filter(p => p.assignedClinicianId === req.user.sub);
  res.json(list.map(p => safePatient(p, req.user.role)));
});
router.get("/patients/:id", allowRoles("patient", "clinician", "receptionist", "administrator"), (req, res) => {
  const p = patients.find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: "Patient record not found." });
  if (req.user.role === "receptionist") return res.json(safePatient(p, "receptionist"));
  const visible = visiblePatient(req, req.params.id);
  if (!visible) return res.status(403).json({ error: "You cannot access this patient record." });
  res.json(safePatient(visible, req.user.role));
});

// Appointments: reception can manage scheduling; patients only see their own; clinicians see assigned appointments.
router.get("/appointments", allowRoles("patient", "clinician", "receptionist", "administrator"), (req, res) => {
  let rows = appointments;
  if (req.user.role === "patient") rows = rows.filter(a => a.patientId === req.user.patientId);
  if (req.user.role === "clinician") rows = rows.filter(a => a.clinicianId === req.user.sub);
  res.json(rows);
});
const appointmentSchema = z.object({
  patientId: z.string().min(3), clinicianId: z.string().min(3),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), time: z.string().regex(/^\d{2}:\d{2}$/),
  reason: z.string().trim().min(3).max(160)
});
router.post("/appointments", allowRoles("receptionist", "administrator"), (req, res) => {
  const parsed = appointmentSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Appointment details are invalid. Check patient, clinician, date, time and reason." });
  if (!patients.some(p => p.id === parsed.data.patientId) || !users.some(u => u.id === parsed.data.clinicianId && u.role === "clinician"))
    return res.status(400).json({ error: "The selected patient or clinician does not exist." });
  const item = { id: `a-${Date.now()}`, ...parsed.data, status: "pending" };
  appointments.push(item);
  res.status(201).json(item);
});

// Lab users see orders/results only; patient and clinician access is relationship-limited.
router.get("/lab-results", allowRoles("patient", "clinician", "lab", "administrator"), (req, res) => {
  let rows = labResults;
  if (req.user.role === "patient") rows = rows.filter(r => r.patientId === req.user.patientId);
  if (req.user.role === "clinician") rows = rows.filter(r => visiblePatient(req, r.patientId));
  res.json(rows);
});
const labSchema = z.object({ patientId: z.string().min(3), orderName: z.string().trim().min(3).max(100) });
router.post("/lab-results", allowRoles("lab", "administrator"), (req, res) => {
  const parsed = labSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Provide a valid patient ID and test name." });
  if (!patients.some(p => p.id === parsed.data.patientId)) return res.status(404).json({ error: "Patient record not found." });
  const item = { id: `l-${Date.now()}`, ...parsed.data, status: "processing", result: null, collectedAt: new Date().toISOString().slice(0, 10) };
  labResults.push(item);
  res.status(201).json(item);
});

// Billing data is isolated from clinical notes and restricted to billing staff, patient-own, or admin.
router.get("/invoices", allowRoles("patient", "billing", "administrator"), (req, res) => {
  const rows = req.user.role === "patient" ? invoices.filter(i => i.patientId === req.user.patientId) : invoices;
  res.json(rows);
});
router.patch("/invoices/:id/status", allowRoles("billing", "administrator"), (req, res) => {
  const schema = z.object({ status: z.enum(["paid", "unpaid", "refunded"]) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invoice status must be paid, unpaid, or refunded." });
  const invoice = invoices.find(i => i.id === req.params.id);
  if (!invoice) return res.status(404).json({ error: "Invoice not found." });
  invoice.status = parsed.data.status;
  res.json(invoice);
});

// Admin-only user directory. Passwords are never returned.
router.get("/admin/users", allowRoles("administrator"), (req, res) => {
  res.json(users.map(({ id, name, email, role }) => ({ id, name, email, role })));
});
module.exports = router;
