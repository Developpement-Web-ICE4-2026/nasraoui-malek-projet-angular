# Product specification | SelmiDental
Existing dental laboratory; paper/notebook order tracking; lab collects and delivers; physical impressions and digital STL scans supported. Confirmed categories: zirconia, two 3D printers, dental CAD and intraoral scanning. Exact models and remaining services TBD. French and English. No invoices, prices or payments in scope.

## Roles
Visitor: public content and contact. USER: Google sign-in, profile, request appointment and client verification, subscribe. CLIENT: approved dentist, own clinic/cases/attachments, bookings and delivery tracking. STAFF: verify clients, manage cases/logistics/availability/appointments, content/newsletters. ADMIN: staff roles, settings and audit; all privileged checks backend-enforced. Prevent self-promotion; staff cannot grant admin. Use provider subject as stable identity, not email alone. Demo auth only in explicitly local mode.

## Functional modules
- Public site: bilingual editable services/technology CRUD, contact request form, marketing portfolio, published/unpublished status.
- Portfolio: staff upload photos/STL with title, captions, permissions and material metadata. Three.js STLLoader, orbit/zoom/reset, fallback image, lazy load/dispose; sample public models synthetic/non-identifying only. Private clinical files never automatically published.
- Contact and booking: select staff-defined available slot, timezone Africa/Tunis, submit reason; auto acknowledgment, staff accepts/rejects/counterproposes; confirm date/time in email; pending reservation expires or releases on reject/cancel; DB transaction and uniqueness prevent conflicting bookings; define slot duration in settings (30 min proposed). Contact form rate-limited, email templates bilingual. No real email in demo.
- Clients: staff creates/approves dentist clinic relationship; profile, clinic addresses, account status.
- Cases: create from dentist or staff, unique code, clinic, reference pseudonym, service, physical/digital input, instructions, requested due date, attachments, status, owner; history actor/time. Staff validates case. Dentist sees only own authorized cases. CRUD at minimum Service and PortfolioItem (hard delete only safe unused items; case archive rather than destructive deletion). 
- Logistics: staff schedules pickup and delivery, notes, clinic address, assigned staff, proof/status and timestamps. No route optimization in MVP. Digital-only case skips physical pickup; delivery of physical prosthesis still required. Handle rescheduling, rejected requests and rework.
- Communication: opt-in subscriptions, unsubscribe, preview/test send, draft/sent/failed history, recipient consent and idempotent sending. Separate transactional email from marketing. No mass real emails without approval.
- Dashboard: active cases, due/late cases, ready for delivery, appointments; filters and status counts from actual records.

## Case state machine (proposed; validate with lab)
REQUESTED -> AWAITING_COLLECTION (physical) -> RECEIVED -> IN_PRODUCTION -> QUALITY_CONTROL -> READY_FOR_DELIVERY -> OUT_FOR_DELIVERY -> DELIVERED. Digital request goes to RECEIVED once verified. QUALITY_CONTROL may return to IN_PRODUCTION for rework. REQUESTED may be rejected/canceled with reason. Restrict transitions by role, record audit history atomically. No clinical decision support.

## Nonfunctional
Responsive, accessible, stable API, privacy by design, audit, backups, validation and idempotency. Demo data only; no real health data until legal, security and hosting reviews. Optional later: QR case tracking, PDFs, case messages and detailed analytics. Open questions: exact models, address, public contact, branding rights, case fields, lab staff privileges, SLA/retention, pickup zones, actual deadline and approval workflow.
