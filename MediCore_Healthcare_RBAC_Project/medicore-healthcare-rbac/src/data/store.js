// Synthetic demo data only. Replace with a properly secured database for production.
const users = [
  { id: "u-pat-1", name: "Aarav Sharma", email: "patient@medicore.test", password: "Patient@123", role: "patient", patientId: "p-100", clinicianIds: [] },
  { id: "u-doc-1", name: "Dr. Meera Iyer", email: "clinician@medicore.test", password: "Doctor@123", role: "clinician", patientId: null, clinicianIds: ["p-100", "p-200"] },
  { id: "u-rec-1", name: "Riya Reception", email: "reception@medicore.test", password: "Reception@123", role: "receptionist", patientId: null, clinicianIds: [] },
  { id: "u-lab-1", name: "Kabir Lab", email: "lab@medicore.test", password: "Lab@123", role: "lab", patientId: null, clinicianIds: [] },
  { id: "u-bill-1", name: "Nisha Billing", email: "billing@medicore.test", password: "Billing@123", role: "billing", patientId: null, clinicianIds: [] },
  { id: "u-admin-1", name: "System Admin", email: "admin@medicore.test", password: "Admin@123", role: "administrator", patientId: null, clinicianIds: [] }
];
const patients = [
  { id: "p-100", name: "Aarav Sharma", dob: "1998-04-12", phone: "9000000100", email: "aarav@example.test", address: "Bhopal, MP", allergies: ["Penicillin"], diagnosis: "Seasonal asthma", notes: "Synthetic demo record", assignedClinicianId: "u-doc-1" },
  { id: "p-200", name: "Diya Verma", dob: "1987-09-03", phone: "9000000200", email: "diya@example.test", address: "Indore, MP", allergies: ["None recorded"], diagnosis: "Hypertension", notes: "Synthetic demo record", assignedClinicianId: "u-doc-1" }
];
const appointments = [
  { id: "a-501", patientId: "p-100", clinicianId: "u-doc-1", date: "2026-12-10", time: "10:30", status: "confirmed", reason: "Routine follow-up" },
  { id: "a-502", patientId: "p-200", clinicianId: "u-doc-1", date: "2026-12-11", time: "12:00", status: "pending", reason: "Review" }
];
const labResults = [
  { id: "l-701", patientId: "p-100", orderName: "Complete blood count", status: "ready", result: "Within expected range", collectedAt: "2026-12-05" },
  { id: "l-702", patientId: "p-200", orderName: "Lipid profile", status: "processing", result: null, collectedAt: "2026-12-07" }
];
const invoices = [
  { id: "i-801", patientId: "p-100", amount: 850, currency: "INR", status: "unpaid", description: "Consultation and CBC" },
  { id: "i-802", patientId: "p-200", amount: 1200, currency: "INR", status: "paid", description: "Consultation and lipid profile" }
];
module.exports = { users, patients, appointments, labResults, invoices };
