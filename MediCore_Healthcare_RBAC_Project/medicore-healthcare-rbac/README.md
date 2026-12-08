# MediCore — Healthcare Role-Based Frontend & API

A portfolio/assessment-ready demo showing six role-specific healthcare workspaces with **backend-enforced role permissions and patient-record relationship checks**.

> **Important:** This is an educational demonstration, not a production electronic health record (EHR). It uses synthetic records and an in-memory data store. Do not enter real patient data. Production use would require a compliant hosting environment, persistent database, encryption/key management, audited access, stronger identity verification, backups, retention controls and a formal privacy/security review.

## Roles and access model

| Role | Permitted demo access |
|---|---|
| Patient | Own demographics, own appointments, own lab results and own invoices |
| Clinician | Assigned patient clinical records, assigned appointments and related lab results |
| Receptionist | Patient demographics and appointment scheduling; no diagnosis, allergies or clinical notes |
| Lab | Lab queue and creation of lab orders; no billing or clinical notes |
| Billing | Invoice list and invoice status updates; no lab/clinical data |
| Administrator | Demo-wide patient, appointment, invoice, lab and user views |

The UI adapts to the signed-in role, but **the API is the security boundary**. Every protected route authenticates the bearer token and checks role/record relationship. Patient and clinician routes additionally enforce ownership/assignment.

## Requirements

- Node.js 18 or later
- npm

## Run locally

```bash
npm install
cp .env.example .env
# Set JWT_SECRET to a long random value in .env before deployment.
npm start
```

Open **http://localhost:4000**.

For development with automatic restart:

```bash
npm run dev
```

## Demo accounts

All data is fictional. Passwords are intentionally simple for local assessment demonstration only.

| Role | Email | Password |
|---|---|---|
| Patient | patient@medicore.test | Patient@123 |
| Clinician | clinician@medicore.test | Doctor@123 |
| Receptionist | reception@medicore.test | Reception@123 |
| Lab | lab@medicore.test | Lab@123 |
| Billing | billing@medicore.test | Billing@123 |
| Administrator | admin@medicore.test | Admin@123 |

## API overview

All endpoints are under `/api`. Login returns a short-lived JWT. Send it as `Authorization: Bearer <token>`.

| Method | Endpoint | Allowed roles |
|---|---|---|
| POST | `/auth/login` | Public |
| GET | `/auth/me` | Authenticated |
| GET | `/patients` | Patient, clinician, receptionist, administrator |
| GET | `/patients/:id` | Patient, clinician, receptionist, administrator (relationship rules apply) |
| GET / POST | `/appointments` | Patient/clinician/receptionist/admin; create: receptionist/admin |
| GET / POST | `/lab-results` | Patient/clinician/lab/admin; create: lab/admin |
| GET | `/invoices` | Patient/billing/admin |
| PATCH | `/invoices/:id/status` | Billing/admin |
| GET | `/admin/users` | Administrator |

Example login:

```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"patient@medicore.test","password":"Patient@123"}'
```

## Tests

```bash
npm test
npm run test:coverage
```

The Jest + Supertest suite covers:
- successful patient access to own record;
- patient-to-patient boundary denial;
- assigned clinician access to clinical fields;
- receptionist demographic-only response;
- forbidden billing-to-lab access;
- unauthenticated access rejection;
- invalid appointment payload and safe error response;
- admin user listing without password exposure;
- controlled not-found invoice failure.

The expected test result is **9 passing tests**. Run the commands locally and capture your own terminal output for the submission evidence.

## Design decisions

1. **Least privilege:** each endpoint declares allowed roles; access is denied by default when a role is not listed.
2. **Relationship checks:** patients are limited to their own `patientId`; clinicians are limited to records assigned to their user ID.
3. **Field-level privacy:** reception sees demographics only; clinical fields are returned only to clinicians assigned to the patient and administrators.
4. **Validation:** Zod validates login, appointment, lab order and invoice status payloads.
5. **Safe errors:** clients receive useful messages, not stack traces or internal exception details.
6. **Security middleware:** Helmet headers, JSON body size limit, login rate limiting and short-lived signed tokens are included.
7. **Readable modules:** data, routes, middleware, tests and frontend assets are separated.

## Suggested assessment demonstration

1. Sign in as patient and show own appointments/invoices.
2. Sign in as receptionist and show demographics, then create an appointment.
3. Sign in as clinician and show assigned patient clinical details.
4. Try the patient endpoint with another patient's ID using the patient token; show HTTP 403.
5. Sign in as lab and show lab queue; sign in as billing and show invoices.
6. Sign in as administrator and show user directory.
7. Run `npm test` and capture the passing output.

## GitHub submission

Create a repository named `medicore-healthcare-rbac`, then:

```bash
git init
git add .
git commit -m "Build MediCore role-based healthcare workspace"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/medicore-healthcare-rbac.git
git push -u origin main
```

Use meaningful follow-up commits, for example:
- `Add backend role and record relationship authorization`
- `Add healthcare role dashboards`
- `Add validation and safe API error handling`
- `Add authorization boundary tests and setup documentation`

## Known demo limitations / next steps

- In-memory records reset when the server restarts.
- Demo passwords are plaintext in the sample store; production must use a password hashing algorithm such as Argon2id or bcrypt and a real identity provider.
- Add database transactions, audit logs, CSRF strategy where applicable, refresh-token/session revocation, encryption at rest/in transit, secrets manager, consent controls and deployment hardening before any real-world use.
- The frontend is a lightweight responsive vanilla-JS client to keep setup simple; backend access rules remain independently testable.
