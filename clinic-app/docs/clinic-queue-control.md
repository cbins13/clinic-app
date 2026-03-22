# Clinic Queue Control

## Overview

The Clinic Queue Control module is the administrative interface for managing the medical clinic queue. Staff members (Clerks, Doctors, and Administrators) use this page to serve tickets, assign doctors, complete consultations, and monitor the queue in real time. The page is accessible from the sidebar under **Clinic Operations > Queue Control** and requires authentication with the appropriate role.

---

## User Manual

### Accessing the Queue Control Page

Navigate to:

```
/clinic/queue-control
```

This page requires authentication. It is visible in the sidebar under **Clinic Operations** for users with one of the following roles: Administrator, Clerk, Doctor (Intern), Doctor (Resident), or Nurse.

### Queue Controls

The top section of the page contains action buttons for managing the queue. Button visibility depends on your role:

| Button               | Roles                          | Description                                                                 |
| -------------------- | ------------------------------ | --------------------------------------------------------------------------- |
| PAUSE QUEUE          | Clerk, Administrator           | Pauses the queue, preventing new tickets from being generated               |
| RESUME QUEUE         | Clerk, Administrator           | Resumes the queue after it has been paused                                  |
| SERVE NEXT TICKET    | All staff roles                | Changes the oldest waiting ticket to "Serving" status                       |
| COMPLETE CURRENT     | All staff roles                | Marks the currently serving ticket as "Completed"                           |
| RESET QUEUE          | Clerk, Administrator           | Deletes all tickets and resets the ticket counter (requires confirmation)   |

### Current Status

Below the control buttons, a status line shows the ticket currently being served, including:

- Ticket code and type (e.g., "EF007 - Employee, Follow-up")
- Assigned doctor name and type badge (Intern or Resident), if a doctor has been assigned

If no ticket is being served, the message "No ticket currently being served" is displayed.

### Stats Cards

A 2x2 grid of statistics cards shows real-time counts for today:

| Card         | Description                              |
| ------------ | ---------------------------------------- |
| Waiting      | Number of tickets waiting to be served   |
| Completed    | Number of tickets completed today        |
| Serving      | Number of tickets currently being served |
| Total Today  | Total tickets generated today            |

### Today's Tickets Table

A table lists all tickets generated today with the following columns:

| Column     | Description                                              |
| ---------- | -------------------------------------------------------- |
| Ticket #   | The unique ticket code (e.g., SC006)                     |
| User Type  | Student or Employee                                      |
| Queue Type | Consultation, Follow-up, Physical Exam, or Vaccine       |
| Time       | The time the ticket was created                          |
| Status     | Badge showing WAITING (orange), SERVING (blue), or COMPLETED (green) |
| Doctor     | Name of assigned doctor with Intern/Resident badge, or "-" |
| Actions    | Role-dependent action buttons (see below)                |

### Table Action Buttons

| Ticket Status | Button          | Available To                          | Action                                  |
| ------------- | --------------- | ------------------------------------- | --------------------------------------- |
| Waiting       | Play icon       | Clerk, Admin, Doctors                 | Moves ticket directly to "Serving"      |
| Serving       | Assign icon     | Doctor (Intern), Doctor (Resident)    | Opens the Assign Doctor dialog          |
| Serving       | Complete icon   | Clerk, Admin, Doctors                 | Marks the ticket as "Completed"         |
| Completed     | Requeue icon    | Clerk, Admin, Doctors                 | Moves the ticket back to "Waiting"      |

### Assigning a Doctor

When a doctor clicks the assign icon on a serving ticket, a dialog appears showing:

1. The ticket number and type information
2. An informational message explaining that the assignment will use the logged-in account's name and doctor type
3. If another doctor is already assigned, a note showing the current assignment and the ability to take over

Click **ASSIGN MYSELF** to record the assignment. The backend automatically determines whether the user is an Intern or Resident based on their role.

### Consultation Process Flow

The standard workflow for serving a patient is:

1. **Clerk** clicks SERVE NEXT TICKET -- ticket status changes to "Serving"
2. **Doctor (Intern)** clicks the assign icon to record themselves as the serving doctor
3. After the intern is done, **Doctor (Resident)** clicks the assign icon to take over the ticket
4. **Clerk** clicks COMPLETE CURRENT or the complete icon in the table -- ticket status changes to "Completed"

Each doctor assignment is recorded as a separate row in the database for audit purposes.

---

## Ticket Statuses

| Status    | Badge Color | Description                               |
| --------- | ----------- | ----------------------------------------- |
| Waiting   | Orange      | Ticket is in the queue, not yet served    |
| Serving   | Blue        | Patient is currently being attended to    |
| Completed | Green       | Consultation is finished                  |

---

## Technical Reference

### Database

**Table:** `queue_settings`

| Column     | Type               | Description                          |
| ---------- | ------------------ | ------------------------------------ |
| id         | bigint (PK)        | Auto-incrementing primary key        |
| key        | varchar, unique    | Setting name (e.g., `is_paused`)     |
| value      | varchar, nullable  | Setting value (e.g., `true`/`false`) |
| created_at | timestamp          | When the setting was created         |
| updated_at | timestamp          | Last modification time               |

**Table:** `ticket_doctor_assignments`

| Column          | Type                        | Description                                   |
| --------------- | --------------------------- | --------------------------------------------- |
| id              | bigint (PK)                 | Auto-incrementing primary key                 |
| queue_ticket_id | bigint (FK -> queue_tickets)| The ticket being assigned                     |
| user_id         | bigint (FK -> users)        | The doctor user                               |
| doctor_type     | enum('intern', 'resident')  | Type derived from the doctor's role           |
| assigned_at     | timestamp                   | When the assignment was recorded              |
| created_at      | timestamp                   | Row creation time                             |
| updated_at      | timestamp                   | Row update time                               |

### Models

**`app/Models/QueueSetting.php`**

Static helpers for managing queue-wide settings:

- `QueueSetting::isPaused(): bool` -- Checks if the queue is paused
- `QueueSetting::setPaused(bool $paused): void` -- Sets the pause state

**`app/Models/TicketDoctorAssignment.php`**

Tracks each doctor self-assignment to a ticket. Relationships:

- `queueTicket()` -- BelongsTo `QueueTicket`
- `user()` -- BelongsTo `User`

**`app/Models/QueueTicket.php`** (relationships added for Queue Control)

- `doctorAssignments()` -- HasMany `TicketDoctorAssignment`
- `latestDoctorAssignment()` -- HasOne `TicketDoctorAssignment` (latest by `assigned_at`)

### Controller

**File:** `app/Http/Controllers/QueueControlController.php`

| Method         | HTTP | Route                                          | Description                                         |
| -------------- | ---- | ---------------------------------------------- | --------------------------------------------------- |
| `index`        | GET  | `/clinic/queue-control`                        | Renders the admin page with tickets, stats, status  |
| `serveNext`    | POST | `/clinic/queue-control/serve-next`             | Serves the oldest waiting ticket                    |
| `serve`        | POST | `/clinic/queue-control/{id}/serve`             | Serves a specific ticket (or requeues if completed) |
| `complete`     | POST | `/clinic/queue-control/{id}/complete`          | Marks a serving ticket as completed                 |
| `assignDoctor` | POST | `/clinic/queue-control/{id}/assign-doctor`     | Creates a doctor assignment for the logged-in user  |
| `pause`        | POST | `/clinic/queue-control/pause`                  | Toggles the queue pause state                       |
| `reset`        | POST | `/clinic/queue-control/reset`                  | Deletes all tickets (resets sequence)               |

### Routes

All routes are defined in `routes/clinic.php` and require the `auth` and `module:clinic-queue-control,read` middleware.

| Name                            | Method | URI                                            | Action                                  |
| ------------------------------- | ------ | ---------------------------------------------- | --------------------------------------- |
| `clinic.queue-control.index`    | GET    | `/clinic/queue-control`                        | `QueueControlController@index`          |
| `clinic.queue-control.serve-next` | POST | `/clinic/queue-control/serve-next`             | `QueueControlController@serveNext`      |
| `clinic.queue-control.serve`    | POST   | `/clinic/queue-control/{queueTicket}/serve`    | `QueueControlController@serve`          |
| `clinic.queue-control.complete` | POST   | `/clinic/queue-control/{queueTicket}/complete` | `QueueControlController@complete`       |
| `clinic.queue-control.assign-doctor` | POST | `/clinic/queue-control/{queueTicket}/assign-doctor` | `QueueControlController@assignDoctor` |
| `clinic.queue-control.pause`    | POST   | `/clinic/queue-control/pause`                  | `QueueControlController@pause`          |
| `clinic.queue-control.reset`    | POST   | `/clinic/queue-control/reset`                  | `QueueControlController@reset`          |

### Frontend

| File                                                        | Purpose                                                      |
| ----------------------------------------------------------- | ------------------------------------------------------------ |
| `resources/js/pages/clinic/queue-control/index.tsx`         | Main admin page with controls, stats, table, and assign dialog |
| `resources/js/components/app-sidebar.tsx`                   | Sidebar with Clinic Operations nav group                     |
| `resources/js/types/queue.ts`                               | TypeScript types for queue tickets, doctor assignments, stats |

### Roles & Permissions

| Role               | Pause/Reset | Serve/Complete | Assign Doctor |
| ------------------ | ----------- | -------------- | ------------- |
| Administrator      | Yes         | Yes            | No            |
| Clerk              | Yes         | Yes            | No            |
| Doctor (Intern)    | No          | Yes            | Yes (Intern)  |
| Doctor (Resident)  | No          | Yes            | Yes (Resident)|
| Nurse              | No          | Yes            | No            |

### Module Registration

Registered in `database/seeders/RbacSeeder.php` as:

- **Module name:** Clinic Queue Control
- **Module slug:** `clinic-queue-control`
- **Category:** Clinic Operations

---

# Clinic Queue Display

## Overview

The Clinic Queue Display is a public-facing, read-only page designed to be shown on a monitor in the clinic waiting area. It displays the tickets currently being served and the waiting queue in real time, refreshing automatically every 10 seconds. No authentication is required.

---

## User Manual

### Accessing the Queue Display

Navigate to:

```
/queue-display
```

No authentication is required. Open this URL in a browser on the clinic's display monitor.

For best results, press **F11** to enter full-screen mode in the browser.

### Page Layout

#### Header

- **Title:** "SLU Medical Clinic Queue"
- **Date:** Current date displayed in full format (e.g., "Sunday, March 22, 2026")
- **Clock:** Live clock updating every second, shown in monospace font
- **Buttons** (top-right corner):
  - **X** -- Closes the browser tab (if allowed by the browser)
  - **Refresh** -- Manually triggers a page reload

#### Now Serving Section

Displays tickets that are currently being served:

- **When no tickets are being served:** A card with the message "No tickets being served" and a loading spinner with "Waiting for tickets to be served..." text
- **When ticket(s) are being served:** One card per serving ticket showing:
  - Ticket code in large green bold text (e.g., "EF007")
  - User type and queue type (e.g., "Employee, Follow-up")
  - Date and time the ticket was created
  - Doctor name and type badge (Intern/Resident), if a doctor has been assigned
  - A "CURRENTLY SERVING" pill badge

Multiple serving tickets are displayed side-by-side in a responsive two-column grid.

#### Waiting Queue Section

Appears below the "Now Serving" section when there are waiting tickets:

- **Heading:** "Waiting Queue"
- Each ticket is shown as a compact card with:
  - Ticket code in bold (e.g., "SC006")
  - User type and queue type
  - A "Position N" badge indicating queue position (1, 2, 3, etc.)

Cards are laid out in a horizontal wrapping row.

### Auto-Refresh

The page automatically refreshes ticket data every **10 seconds** using a background Inertia reload. Only the ticket data is refreshed -- the live clock continues running independently and is not interrupted by data updates.

---

## Technical Reference

### Controller

**File:** `app/Http/Controllers/QueueDisplayController.php`

| Method  | HTTP | Route            | Description                                              |
| ------- | ---- | ---------------- | -------------------------------------------------------- |
| `index` | GET  | `/queue-display` | Fetches today's serving and waiting tickets with doctors |

The controller returns two props:

- `servingTickets` -- Array of tickets with status "serving", including doctor assignment data
- `waitingTickets` -- Array of tickets with status "waiting", each with a `position` field (1-indexed)

### Routes

Defined in `routes/web.php` as an **unauthenticated** route:

| Name            | Method | URI              | Action                           |
| --------------- | ------ | ---------------- | -------------------------------- |
| `queue.display` | GET    | `/queue-display` | `QueueDisplayController@index`   |

### Frontend

| File                                      | Purpose                                              |
| ----------------------------------------- | ---------------------------------------------------- |
| `resources/js/pages/queue/display.tsx`    | Full-screen display page with serving cards, waiting queue, and live clock |

### TypeScript Types

Reuses existing types from `resources/js/types/queue.ts`:

- `QueueTicketWithDoctor` -- Ticket with doctor assignment data (used for serving tickets)
- `DoctorAssignment` -- Doctor assignment with user info and type
- `WaitingTicket` -- Extends `QueueTicketWithDoctor` with `position: number` (defined inline in the page)
