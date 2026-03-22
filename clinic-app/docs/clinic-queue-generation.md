# Clinic Queue Generation

## Overview

The Clinic Queue Generation module provides a self-service kiosk-style interface where patients can generate numbered queue tickets before being seen by clinic staff. The page is publicly accessible (no login required) and is designed for use on a shared terminal or tablet placed at the clinic entrance.

Each ticket is assigned a unique code based on the patient's category and the type of service they need. Tickets are persisted to the database so clinic staff can reference them from other modules (e.g., Queue Control).

---

## User Manual

### Accessing the Queue Page

Navigate to:

```
/medical-clinic-queue
```

No authentication is required. This page is intended for patients arriving at the clinic.

### Step 1 -- Select Your Category

When you open the page you will see two sections:

**Select User Type**

Choose one:

| Option     | Description                                    |
| ---------- | ---------------------------------------------- |
| Student    | For currently enrolled students                |
| Employee   | For university faculty, staff, and employees   |

**Select Queue Type (Service/Purpose)**

Choose one:

| Option        | Code | Description                          |
| ------------- | ---- | ------------------------------------ |
| Consultation  | C    | General medical consultation         |
| Follow-up     | F    | Return visit for an existing concern |
| Physical Exam | P    | Required physical examination        |
| Vaccine       | V    | Vaccination services                 |

Both selections are required. The selected card will be highlighted with a dark border.

### Step 2 -- Generate Ticket

Once both a user type and a queue type are selected, the **Generate Ticket** button becomes active. Click it to create your queue ticket.

### Step 3 -- View Your Ticket

After generating, a ticket screen appears showing:

- **Ticket Code** -- A unique identifier (e.g., `SC006` = Student, Consultation, ticket #6)
- **Category** -- Your user type and queue type in plain text (e.g., "Student, Consultation")
- **Date & Time** -- When the ticket was generated

A message reads: *"Please wait for your number to be called"*

### Step 4 -- Print or Start a New Ticket

Two buttons are available on the ticket screen:

#### Print Ticket

Opens the browser's native print dialog. The print layout is pre-configured for thermal receipt printers (80mm paper width). Only the ticket content is printed -- the background, header, and buttons are hidden.

**Recommended printer settings:**

- Paper size: 80mm (or "Receipt" / "POS" if available)
- Margins: Minimal / None
- Scale: Fit to page width

#### New Ticket

Opens a confirmation dialog:

> **Save this ticket?**
> Would you like to save this ticket before starting a new one?

- **YES, SAVE** -- Keeps the current ticket in the system and returns to the selection screen to generate another ticket.
- **NO** -- Deletes the current ticket from the system (useful if the wrong options were selected) and returns to the selection screen.

---

## Ticket Code Format

Each ticket code is composed of three parts:

```
[User Type Prefix][Queue Type Prefix][Sequence Number]
```

**User Type Prefixes:**

| User Type | Prefix |
| --------- | ------ |
| Student   | S      |
| Employee  | E      |

**Queue Type Prefixes:**

| Queue Type    | Prefix |
| ------------- | ------ |
| Consultation  | C      |
| Follow-up     | F      |
| Physical Exam | P      |
| Vaccine       | V      |

**Sequence Number:** A zero-padded number (minimum 3 digits) that increments per user-type + queue-type combination. The sequence does not reset daily.

**Examples:**

| Code    | Meaning                                   |
| ------- | ----------------------------------------- |
| `SC001` | Student, Consultation, ticket #1          |
| `EV012` | Employee, Vaccine, ticket #12             |
| `SF003` | Student, Follow-up, ticket #3             |
| `EP100` | Employee, Physical Exam, ticket #100      |

---

## Technical Reference

### Database

**Table:** `queue_tickets`

| Column          | Type                                                    | Description                        |
| --------------- | ------------------------------------------------------- | ---------------------------------- |
| id              | bigint (PK)                                             | Auto-incrementing primary key      |
| user_type       | enum('student', 'employee')                             | Patient category                   |
| queue_type      | enum('consultation', 'follow_up', 'physical_exam', 'vaccine') | Service type              |
| ticket_code     | varchar(10), unique                                     | Generated ticket code (e.g., SC001)|
| sequence_number | unsigned int                                            | Numeric sequence per type pair     |
| status          | enum('waiting', 'serving', 'completed', 'cancelled')    | Current ticket status              |
| created_at      | timestamp                                               | When the ticket was generated      |
| updated_at      | timestamp                                               | Last modification time             |

### Model

**File:** `app/Models/QueueTicket.php`

Key method:

- `QueueTicket::generateTicket(string $userType, string $queueType): QueueTicket` -- Creates a new ticket inside a database transaction with row-level locking (`lockForUpdate`) to prevent duplicate sequence numbers under concurrent access.

Accessors:

- `user_type_label` -- Returns the user type with the first letter capitalized (e.g., "Student")
- `queue_type_label` -- Returns the human-readable queue type (e.g., "Physical Exam")

### Controller

**File:** `app/Http/Controllers/QueueTicketController.php`

| Method    | HTTP     | Route                              | Description                       |
| --------- | -------- | ---------------------------------- | --------------------------------- |
| `create`  | GET      | `/medical-clinic-queue`            | Renders the selection screen      |
| `store`   | POST     | `/medical-clinic-queue`            | Validates input, generates ticket |
| `destroy` | DELETE   | `/medical-clinic-queue/{id}`       | Deletes a discarded ticket        |

### Routes

All routes are **unauthenticated** (no middleware). Defined in `routes/web.php`:

| Name            | Method | URI                                | Action                              |
| --------------- | ------ | ---------------------------------- | ----------------------------------- |
| `queue.create`  | GET    | `/medical-clinic-queue`            | `QueueTicketController@create`      |
| `queue.store`   | POST   | `/medical-clinic-queue`            | `QueueTicketController@store`       |
| `queue.destroy` | DELETE | `/medical-clinic-queue/{queueTicket}` | `QueueTicketController@destroy` |

### Frontend

| File                                           | Purpose                                                |
| ---------------------------------------------- | ------------------------------------------------------ |
| `resources/js/pages/queue/index.tsx`           | Main page with SelectionView and TicketView components |
| `resources/js/layouts/queue-layout.tsx`         | Standalone layout (dark navy background, no sidebar)   |
| `resources/js/types/queue.ts`                  | TypeScript type definition for QueueTicket             |
| `resources/css/app.css` (`@media print` block) | Print stylesheet for thermal receipt printers          |

### Module Registration

The feature is registered in the RBAC seeder (`database/seeders/RbacSeeder.php`) as:

- **Module name:** Clinic Queue Generation
- **Module slug:** `clinic-queue-generation`
- **Category:** Clinic Operations
