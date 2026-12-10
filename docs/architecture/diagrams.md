# Draft diagrams (Mermaid)
## Deployment
```mermaid
flowchart TD
 B[Browser] --> A[Angular SPA]
 A --> N[NestJS REST / Swagger]
 N --> P[(PostgreSQL / Neon)]
 N --> S[MinIO / R2]
 N --> E[Mailpit / Resend]
 N --> G[Google identity verification]
```
## Case lifecycle
```mermaid
stateDiagram-v2
 [*] --> Requested
 Requested --> AwaitingCollection: physical
 Requested --> Received: digital validated
 AwaitingCollection --> Received
 Received --> InProduction
 InProduction --> QualityControl
 QualityControl --> InProduction: rework
 QualityControl --> Ready
 Ready --> OutForDelivery
 OutForDelivery --> Delivered
 Requested --> Canceled
 Delivered --> [*]
```
## Booking sequence
```mermaid
sequenceDiagram
 actor Dentist
 participant API
 participant DB
 participant Staff
 participant Mail
 Dentist->>API: Request slot
 API->>DB: Atomically reserve + request + outbox
 API-->>Dentist: Pending
 API->>Mail: Acknowledgement
 Staff->>API: Approve or reject
 API->>DB: Atomic decision and slot update
 API->>Mail: Decision notification
```
## Draft ERD
```mermaid
erDiagram
 USER ||--o{ CLINIC_MEMBERSHIP : has
 CLINIC ||--o{ CLINIC_MEMBERSHIP : contains
 CLINIC ||--o{ DENTAL_CASE : requests
 SERVICE ||--o{ DENTAL_CASE : categorizes
 SERVICE ||--o{ PORTFOLIO_ITEM : showcases
 DENTAL_CASE ||--o{ CASE_STATUS_HISTORY : tracks
 DENTAL_CASE ||--o{ SHIPMENT : transports
 DENTAL_CASE ||--o{ MEDIA_FILE : attaches
 USER ||--o{ APPOINTMENT : requests
 AVAILABILITY_SLOT ||--o{ APPOINTMENT : history

## Use cases

The API checks the actor's role and clinic membership before a private operation.

```mermaid
flowchart LR
    Visitor --> Browse([Browse published services and portfolio])
    User --> Book([Request an available appointment])
    Dentist --> Book
    Dentist --> Submit([Submit and follow own clinic cases])
    Staff --> Verify([Approve professional clients])
    Staff --> Decide([Manage slots and appointment decisions])
    Staff --> Produce([Update production and logistics])
    Staff --> Publish([Publish authorized portfolio media])
    Admin --> Grant([Assign privileged roles and review audit events])
```

## Domain classes

```mermaid
classDiagram
    Clinic "1" --> "*" DentalCase : orders
    DentalCase "1" --> "*" CaseStatusHistory : records
    DentalCase "1" --> "*" Shipment : schedules
    User "1" --> "*" CaseStatusHistory : acts
    User "1" --> "*" Appointment : requests
    AvailabilitySlot "1" --> "*" Appointment : retains history
    class DentalCase {
        reference
        impressionType
        currentStatus
        requestedDeadline
        expectedDeliveryAt
    }
    class CaseStatusHistory {
        previousStatus
        newStatus
        changedAt
    }
    class AvailabilitySlot {
        startAt
        endAt
    }
    class Appointment {
        status
        holdUntil
    }
```

## Decisions to verify in the database slices

- A draft booking holds a 30-minute slot for 24 hours or until its start time, whichever comes first. Display the deadline in Africa/Tunis. Keep rejected, canceled and expired requests for history. These are proposed demo defaults for lab review.
- Lock the slot row before reserving or deciding. Within that transaction expire elapsed holds, insert or update the appointment, and enqueue the notification. A partial unique index on slot ID for pending and accepted appointments enforces one current occupant across concurrent requests. Compare deadlines using database time. Reads suppress occupied slots and treat elapsed holds as available.
- For a counterproposal, reserve the alternative and release the original in one transaction. Lock both slots in ID order. If the alternative is occupied, roll back and preserve the original. Test approval versus expiry and concurrent reservation on PostgreSQL in SD-023/024.
- For cases, update the current state and append history in one transaction using the expected previous state. Digital impressions skip pickup. Both input types support delivery of the manufactured prosthesis.
- Keep private case attachments and explicitly cleared portfolio media in distinct storage namespaces. Ownership checks precede access to private object keys. Public views select published portfolio records only.
```
