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
```
