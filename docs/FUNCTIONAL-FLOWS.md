# Functional Flows & Backend Development Specification

**Project:** Mahakavi Bharathiyar Union – Membership & Financial Management
**Prepared:** 23-12-2026 · **Basis:** the client-approved UI (handover of 22-12-2026)
**Purpose:** describe every function of the approved UI as a flow, so the backend can be built behind it without changing the screens.

Diagrams use Mermaid. They display on GitHub, in the VS Code Markdown preview with Mermaid support, and at mermaid.live.

---

## 0. How to use this document

- **Sections 1–3** explain the system: who uses it, the modules, and the rules shared by every module.
- **Section 4** has one flow per module: steps, business rules, data written, the API it needs, and the backend notes.
- **Section 5** shows the main end-to-end lifecycles.
- **Sections 6–7** propose the database tables and API endpoints.
- **Section 8** lists prototype logic that is **not safe for production** and must be corrected in the backend.
- **Sections 9–10** set out the development phases and the client decisions needed before coding starts.

Throughout this document:

- "**Today**" means the server's real date. The prototype uses a fixed demo date of 16-12-2026; see §8.
- **SA** = Super Admin, **SubA** = Sub Admin.

---

## 1. Users and access

| Actor | How they use it | Access |
|---|---|---|
| **Super Admin** | Office bearer (e.g. General Secretary) | Everything. Bypasses all permission checks. Only role allowed to record a duplicate-year subscription correction. |
| **Sub Admin** | Office staff (registration desk, coordinator) | Only the modules and actions ticked in their permission matrix |
| **Public (QR scan)** | Anyone scanning a member's ID card | Read-only verification page: name, Membership ID, status, validity. No login. |

**Permission matrix:** 19 module keys × 7 actions (`view`, `add`, `edit`, `delete`, `export`, `print`, `manage`). The sidebar shows a module only when the user has `view` on its key.

| Sidebar module | Permission key |
|---|---|
| Dashboard | `dashboard` |
| New Member Registration | `memberRegistration` |
| Member List / Profile | `memberList` (edit → `memberProfileEdit`) |
| Membership ID Cards | `idCardGeneration` |
| Welfare Board Management | `welfareBoard` |
| Removed Members | `removedMembersList` (remove → `memberRemoval.edit`, restore → `memberRestoration.manage`) |
| Payment & Receipt, Subscription Receipt, Other Payments | `paymentCollection` |
| Annual Subscription, Pending Renewals | `membershipRenewal` |
| Donation Collection | `donationCollection` |
| Income Management | `incomeManagement` |
| Expense Management | `expenseManagement` (add / edit / delete checked separately) |
| Reports & Analytics, Annual Subscription Report | `reportsAccess` (exports → `pdfExcelExport`) |
| Document Management | `documentManagement` (delete checked separately) |
| Notifications | `notificationAccess` |
| Admin Management, Application Settings | `applicationSettings` |
| Help & Support | always visible |

> **Backend rule:** today these checks happen only in the browser. Every API endpoint must repeat the same check on the server. The UI checks are for display only.

---

## 2. Module map

```mermaid
flowchart LR
  LOGIN[Login] --> DASH[Dashboard]
  subgraph MEMBERSHIP
    REG[New Member Registration] --> MEM[(Members)]
    LIST[Member List] --> PROF[Member Profile]
    PROF --> IDC[ID Card + QR]
    WB[Welfare Board] --> MEM
    REM[Removed Members] --> MEM
  end
  subgraph FINANCE
    PAY[Payment & Receipt] --> RCPT[(Receipts / Payments)]
    SUB[Annual Subscription] --> RCPT
    PEND[Pending Renewals] --> SUB
    DON[Donations] --> RCPT
    OTH[Other Payments] --> RCPT
    RCPT --> INC[Income Ledger]
    EXP[Expenses] --> FIN[(Expenses)]
  end
  subgraph REPORTING
    REP[Reports & Analytics]
    ASR[Annual Subscription Report]
  end
  subgraph ADMIN
    DOCS[Documents]
    NOTI[Notifications]
    ADM[Admin Management]
    SET[Settings]
  end
  REG --> RCPT
  REG --> WB
  REG --> DOCS
  RCPT --> REP
  FIN --> REP
  MEM --> ASR
  RCPT --> ASR
  MEM --> DASH
  RCPT --> DASH
  FIN --> DASH
  SET --> REG
  SET --> RCPT
```

---

## 3. Shared rules (apply to every module)

### 3.1 Numbering

| Number | Format | Prototype behaviour | Required backend behaviour |
|---|---|---|---|
| **Membership ID** | `MPLU` + 5 digits, e.g. `MPLU00015` | Highest existing number + 1, worked out in the browser | Issued by the database inside the same transaction as the member insert (a sequence or locked counter). Never reused or changed, even after removal. The form only *previews* the next ID; the server assigns the final one. |
| **Subscription / admission receipt** | `RCP` + `YYYYMMDD` + 3 digits | Counter = number of **all** payments ever + 1 | Per-day counter in the database: `RCP20261216001`, `…002`, … Unique constraint. |
| **Donation receipt** | `DON` + `YYYYMMDD` + 3 digits | Same counter problem | Same per-day database counter |
| **Other-payment receipt** | `OTH` + `YYYYMMDD` + 3 digits | Same counter problem | Same per-day database counter |

The prefixes come from Settings: `memberIdPrefix` and `receiptNumberPrefix`.

### 3.2 Date rules (keep exactly)

| Rule | Formula | Example |
|---|---|---|
| Welfare Board next renewal | renewal date + 5 years − 1 day | 21-09-2026 → **20-09-2031** |
| Welfare status | days to next renewal: > 90 Active · 1–90 Expiring Soon · 0 to −30 Renewal Due · below −30 Expired | — |
| Remaining validity label | ≥ 365 days → "N Years Remaining", else "N Days Remaining", then "Renewal Due" / "Expired" | — |
| Membership validity after a subscription | payment date + `validityMonths` (12) | 12-10-2026 → 12-10-2027 |
| Member payment status | due date > 60 days away → Paid · 1–60 days → Upcoming · 0 to −30 → Pending · below −30 → Expired | — |
| Age | from date of birth to today | — |

All of these are in `src/utils/calculations.ts`, with unit tests. The backend must use the same rules. The simplest route is to share or port that file and its tests.

### 3.3 Money

- A subscription receipt has three particulars: **Admission Fee**, **Annual Subscription** (with period `YYYY – YYYY+1`) and **Welfare / Other Fund**. Total = sum of the three.
- Amount in words follows the selected language: English "Rupees … Only" or Tamil "ரூபாய் … மட்டும்", Indian system (lakh, crore).
- Default fees come from Settings: `registrationFee` (Admission, ₹500) and `annualRenewalFee` (Subscription, ₹300).
- Payment methods: Cash, UPI, Bank Transfer, plus an optional transaction reference.
- Financial summary:
  - Admission → "membership collections"
  - Subscription → "renewal collections"
  - Welfare / Other → "other income"
  - Donations and other payments are counted separately
  - **Balance = total income − total expenses**

### 3.4 Language

- Every label exists in English and Tamil (`src/i18n/translations.ts`).
- Stored data (names, addresses, categories) is kept as entered. Categories and reasons stored in English are shown in Tamil through a lookup map (`valueLabel`).
- The backend stores **codes / English values**, never translated text. The language choice stays in the browser.

### 3.5 Side effects of every write (keep these)

1. **Activity log entry:** actor, role, module, English and Tamil description, timestamp.
2. **Notification**, for registration (more types are listed in §4.19).
3. **Toast** confirmation in the UI.

> **Backend rule:** the log and notification are written by the server **in the same transaction** as the change, not by the browser.

---

## 4. Module flows

### F1. Login and session

```mermaid
flowchart TD
  A[Open site] --> B{Valid session?}
  B -- yes --> D[Dashboard]
  B -- no --> C[Login screen: username + password, language switch]
  C --> E[POST /auth/login]
  E --> F{Credentials OK and user Active?}
  F -- no --> G[Show bilingual error, count failed attempts]
  F -- yes --> H[Create session / token, load user + permissions + settings]
  H --> I[Record last login]
  I --> D
  D --> J[Logout] --> K[End session] --> C
```

- **Prototype:** any username or password works. A demo password is pre-filled. The header has a "Demo Role" switch between Super Admin and Sub Admin.
- **Backend:**
  - real password hashing (bcrypt or argon2)
  - lock the account after repeated failures
  - session timeout
  - remove the pre-filled password and the demo role switch (a real role comes from the user record)
  - "reset password" (Admin Management) sends a reset link or sets a temporary password

### F2. Dashboard

```mermaid
flowchart TD
  A[Open Dashboard] --> B[Date range: default = current year, search box]
  B --> C[GET /dashboard?from&to&q]
  C --> D[KPI cards: total / active / inactive / removed / new this month / pending renewals]
  C --> E[Money cards: admission, subscription, donations, total income, expenses, balance]
  C --> F[Charts: monthly income vs expense, payment-method split]
  C --> G[Recent members, recent payments, latest 5 activity entries]
  D --> H[Click a card -> open the matching module]
```

- **Rules:**
  - "Pending renewals" = not removed and payment status Pending or Expired.
  - "New this month" = registered in the current month.
- **Gap:** the monthly chart uses **fixed sample data** (`MONTHLY_CHART_DATA`). The backend must calculate monthly totals from payments and expenses.

### F3. New member registration

```mermaid
flowchart TD
  A[Open form] --> B{Saved draft exists?}
  B -- yes --> B1[Banner: Load Draft / Discard]
  B -- no --> C
  B1 --> C[Fill sections A-H]
  C --> C1[Occupation dropdown]
  C1 -- Other --> C2[Enter English + Tamil occupation, optional: add to list]
  C --> C3{Welfare Board card?}
  C3 -- Yes --> C4[Reg no, category, original date, last renewal -> next renewal calculated]
  C --> C5[Documents: tick + Upload Aadhaar / WB card / passbook, photo]
  C --> C6[Collect payment now?: Admission + Subscription period + Welfare/Other, method, reference]
  C --> S[Save as Draft -> keep form locally]
  C --> P[Preview Application -> client PDF layout -> Edit / Print / Save]
  C --> V{Validate}
  P --> V
  V -- errors --> C
  V -- ok --> X[Confirm dialog shows previewed ID]
  X --> Y[POST /members]
  Y --> Z1[Server: assign MPLU ID, insert member]
  Z1 --> Z2[If WB = Yes: insert welfare record]
  Z2 --> Z3[If files: store files + document records]
  Z3 --> Z4[If payment: create receipt with 3 particulars]
  Z4 --> Z5[If 'add occupation': insert occupation]
  Z5 --> Z6[Activity log + notification]
  Z6 --> R[Success banner: View Receipt / View Profile / + New Member]
  R --> R1[Two-copy receipt: Office + Member]
```

**Validation (client side, repeated on the server):**

- Required: full name, father / husband name, date of birth, address, village / ward, occupation, nominee name, declaration accepted.
- Mobile: 10 digits. PIN: 6 digits. Aadhaar: 12 digits, optional.
- When Welfare Board = Yes: registration number and original registration date are required.

**Fields stored (member):** names (English / Tamil), father / husband, date of birth, gender, mobile, Aadhaar, occupation (English / Tamil), experience, full address (door / street, village / ward, panchayat, taluk, district, state, PIN), nominee and relation, Welfare Board flag, document checklist, declaration place, approved-by, photo, joining date. Then status = Active, payment status = Paid or Pending, validity dates.

**Backend notes:**

- The whole save is one transaction: member, Welfare Board record, documents, receipt, log and notification.
- The draft can stay in the browser (localStorage). It never reaches the server until saved.

### F4. Member list, profile and edit

```mermaid
flowchart TD
  A[Member List] --> B[Filters: search name/ID/mobile, district, status, payment status, joined date range; paginated]
  B --> C[GET /members?filters&page]
  C --> D{Row action}
  D --> E[View Profile]
  D --> F[Edit Member - needs memberProfileEdit.edit]
  D --> G[Generate ID Card]
  D --> H[Download details CSV]
  F --> F1[Edit dialog: ID read-only, names, mobile, occupation, address parts, Aadhaar, nominee, district, status]
  F1 --> F2{Validate mobile / PIN / Aadhaar}
  F2 -- ok --> F3[PATCH /members/:id -> log]
  E --> P[Profile tabs]
  P --> P1[Personal & membership details]
  P --> P2[Receipt history: view / download / print]
  P --> P3[Annual Subscription year-wise: Paid / Pending per year]
  P --> P4[Welfare Board details + renewal history]
  P --> P5[Renewal history, donation history, documents, activity]
  P --> P6[ID card tab -> opens ID Cards module]
```

- **Rule:** the Membership ID can never be edited.
- **Backend:** `GET /members/:id` returns the member and summary counts. Each tab loads its own data (payments, subscriptions, welfare record, documents, activity).

### F5. Membership ID card and QR verification

```mermaid
flowchart TD
  A[ID Cards] --> B[Select member]
  B --> C[Front: logo, union names, reg no, photo, name, occupation, joining date, valid until, ID, signatory]
  B --> D[Back: slogan, head office address, helpline, email, QR]
  C --> E[Print / Download PDF -> browser print]
  B --> F[Regenerate card -> new card serial]
  D --> G[QR content]
  G --> H[Public scans QR]
  H --> I[GET /verify/:memberId?serial]
  I --> J[Public page: name, ID, status, validity only]
```

- **Prototype:** the QR holds the text `MPLU-VERIFY|ID|status|validity|vSerial`. There is no verification page.
- **Backend:**
  - The QR should hold a URL, e.g. `https://<domain>/verify/MPLU00001?s=<signed token>`.
  - The verification page must show **only** name, ID, status and validity. Never Aadhaar, mobile or address.
  - Regenerating a card invalidates the old token.
- **Layout:** front and back are both CR80 size (85.6 × 54 mm). Do not change it.

### F6. Welfare Board management

```mermaid
flowchart TD
  A[Welfare Board] --> T1[Dashboard tab]
  A --> T2[Member List tab]
  A --> T3[Register / Renew tab]
  T1 --> D1[5 cards: total, active, expiring soon, renewal due, expired - click filters list]
  T1 --> D2[Alert lists: upcoming, due, expired -> Profile / Renew]
  T2 --> L1[13 columns; filters: search, category, occupation, reg year, renewal year, status]
  T3 --> M1[Enter Membership ID]
  M1 --> M2{Member found and not removed?}
  M2 -- no --> M3[Not found message]
  M2 -- yes --> M4[Show member details: name, DOB, father/husband, occupation, mobile, address]
  M4 --> M5{Welfare record exists?}
  M5 -- no --> M6[Register: reg no, category, original date, last renewal, remarks]
  M5 -- yes --> M7[Edit details + Record Renewal]
  M6 --> M8[PUT /welfare/:memberId -> member.hasWelfareBoardCard = true]
  M7 --> M9[POST /welfare/:memberId/renewals: renewal date]
  M9 --> M10[Server: next = date + 5y - 1d, append history, update record]
  M8 --> LOG[Activity log]
  M10 --> LOG
```

- **Sidebar badge:** number of records whose status is not Active (members who aren't removed).
- **Backend:**
  - A nightly job (or calculation on each read) works out the statuses.
  - Optionally, it creates "expiring soon" notifications (§4.19).

### F7. Payment & Receipt (Collect Payment tab)

```mermaid
flowchart TD
  A[Payment & Receipt] --> B[Choose member, type: Admission or Subscription]
  B --> C[Amount, date, method; UPI QR + bank details from Settings]
  C --> D[POST /payments]
  D --> E[Server: receipt number, payment record]
  E --> F{Type = Subscription?}
  F -- yes --> G[Member: payment status Paid, last renewal = date, validity = date + 12 months]
  F -- no --> H[Member: payment status Paid]
  G --> I[Two-copy receipt]
  H --> I
  A --> J[Recent receipts list -> view receipt]
```

- **Note:** this tab predates the three-particular receipt. It records a single amount, which the receipt shows on the Admission or Subscription line.
- **Decision D6:** keep this tab, or route all member payments through the Annual Subscription screen.

### F8. Annual subscription

```mermaid
flowchart TD
  A[Annual Subscription] --> B[Search / select member]
  B --> C[Year list: joining year .. next year, each marked Paid / Pending]
  C --> D[Default = first unpaid year]
  D --> E[Particulars: admission, subscription, welfare/other; date, method, reference]
  E --> F{Year already paid?}
  F -- no --> H[Preview Receipt optional -> Save & Generate Receipt]
  F -- yes --> G{User is Super Admin?}
  G -- no --> G1[Warning with existing receipt, Save disabled]
  G -- yes --> G2[Tick 'Authorized correction' -> Save enabled]
  G2 --> H
  H --> I[POST /subscriptions with override flag]
  I --> J[Server re-checks: year paid? override allowed only for SA]
  J --> K[Create receipt with period YYYY-YYYY+1]
  K --> L{Period >= member's latest renewal year?}
  L -- yes --> M[Update member validity: payment date + 12 months, status Paid, renewal history]
  L -- no --> N[Back-dated year: receipt only, validity unchanged]
  M --> O[Activity log -> two-copy receipt]
  N --> O
  B --> Y[Right panel: year-wise history for the member]
```

- **"Paid" for a year:** a paid receipt for the member with subscription amount > 0 and `periodFrom` equal to that year.
- **Backend:**
  - Enforce "one paid subscription per member per year" in the database, e.g. a unique partial index on `(member_id, period_from)` where `is_correction = false`.
  - A correction is stored with `is_correction = true`, the corrected receipt number, and who approved it.

### F9. Subscription receipt register and receipt view

```mermaid
flowchart TD
  A[Subscription Receipt] --> B[Filters: search, member, date range]
  B --> C[GET /receipts?type=member&filters]
  C --> D[Table: receipt no, date, ID, name, admission, subscription, period, welfare/other, total, method]
  D --> E[View -> two-copy receipt dialog]
  D --> F[Download -> print dialog, Save as PDF]
  D --> G[Print]
  A --> H[New Subscription Receipt -> Annual Subscription]
```

**Receipt layout (do not change):**

- Title and copy label: OFFICE COPY on top, MEMBER COPY below, with a dashed cut line between.
- Header: logo, Tamil and English union names, the Trade Unions Act 1926 note, reg no 145/SVG/2014, Tamil address, phone, and "Regd. Under Trade Unions Act 1926 · Tamil Nadu Labour Welfare Board".
- Body: receipt no and date; the payer sentence with Membership ID; the three-line table and total; amount in words; payment method.
- Footer: member signature, union seal, and treasurer / secretary signature.
- Both copies print on one A4 sheet.

### F10. Pending renewals

```mermaid
flowchart TD
  A[Pending Renewals] --> B[Status cards: Paid, Pending, Expired, Upcoming, All - click to filter]
  B --> C[Search + due-date filter]
  C --> D[GET /members?paymentStatus=...]
  D --> E[Row: Renew Now -> Annual Subscription with member preselected]
```

- **Backend:** payment status is calculated from `renewalDueDate` and today (§3.2). Don't store it as a fixed value, or refresh it nightly.

### F11. Donations

```mermaid
flowchart TD
  A[Donation Collection] --> B{Donor}
  B -- member --> B1[Select member]
  B -- external --> B2[Donor / company name, mobile]
  B1 --> C[Amount, date, method, reference, purpose, remarks]
  B2 --> C
  C --> D[POST /donations]
  D --> E[Server: DON receipt no, record, income entry]
  E --> F[Log -> receipt -> print]
  A --> G[Donation list with filters -> view / print receipt]
```

- **Prototype:** saves the donation **twice**, once in the donation list and once in the payment list.
- **Backend:** store it **once** (see §6). The income ledger reads it from there.

### F12. Other payments

```mermaid
flowchart TD
  A[Other Payments] --> B[Category from Settings list - add new category inline]
  B --> C[Description / payer, amount, date, method, reference, remarks]
  C --> D[POST /other-payments]
  D --> E[Server: OTH receipt no, record, income entry]
  E --> F[Log -> receipt]
  A --> G[List -> edit entry / view receipt]
```

- Default categories: ID Card Re-issue Fee, Hall Booking Contribution, Labour Welfare Board Form Fee, Union Flag & Uniform Fee, Special Welfare Fund.
- **Prototype:** also saved twice, like donations.

### F13. Income ledger

```mermaid
flowchart TD
  A[Income Management] --> B[Filters: date range, category Admission / Subscription / Donation / Other, method, member search]
  B --> C[GET /income?filters]
  C --> D[Totals by category + paginated ledger -> view receipt]
```

- Read-only. It is the union of all receipts.

### F14. Expenses

```mermaid
flowchart TD
  A[Expense Management] --> B[Filters: category, date range]
  A --> C{Can add?}
  C -- yes --> D[Date, category, description, amount, method, bill PDF/image, remarks]
  D --> E{Description and amount > 0?}
  E -- no --> E1[Bilingual error]
  E -- yes --> F[POST /expenses + file upload -> log]
  B --> G[List: view bill, edit if can edit, delete if can delete]
```

- **Categories:** Office Expenses, Building Rent, Travel Expenses, Administrative Expenses, Welfare Activities, Event Expenses, Miscellaneous Expenses.
- **Backend:** delete should be a **soft delete** that is logged, so the accounts keep an audit trail. **Decision D9:** is an approval step needed?

### F15. Reports & analytics

```mermaid
flowchart TD
  A[Reports] --> B[Group: Membership / Payments / Donations / Financial]
  B --> C[Sub-report: 24 in total]
  C --> D[Filters: date range, status or method]
  D --> E[GET /reports/:group/:subReport?filters]
  E --> F[Chart + summary + table]
  F --> G[Download Excel CSV / PDF print]
  A --> H[Button: Annual Subscription Report]
```

- **Sub-reports:**
  - **Membership:** total, new, active, inactive, removed, occupation-wise, district-wise, renewal status.
  - **Payments:** admission collection, subscription collection, pending, transaction history, method-wise.
  - **Donations:** total, donor-wise, monthly, annual.
  - **Financial:** income vs expense, total income, total expense, balance, expense category-wise, monthly, annual.
- **Backend:** aggregates are calculated in SQL. CSV can stay client-side, or the server can stream large exports.

### F16. Annual Subscription Payment Report

```mermaid
flowchart TD
  A[Annual Subscription Report] --> B[Year: joining years .. next year]
  B --> C[Scope: All / Paid / Pending; date range for paid; name; ID; district; occupation]
  C --> D[GET /reports/annual-subscription?year&scope&filters]
  D --> E[Server: members joined by that year, not removed before it]
  E --> F[Paid if a non-correction paid subscription exists for that year]
  F --> G[Summary: total, paid, pending, collected, outstanding = pending x fee]
  G --> H[18-column table]
  H --> I[Excel CSV with BOM / PDF landscape / Print]
```

- **Columns:** S.No., Membership ID, full name, father / husband, contact, complete address, village / ward, panchayat, taluk, district, PIN, occupation, subscription year, amount, status, payment date, receipt number, method.

### F17. Removed members and restoration

```mermaid
flowchart TD
  A[Removed Members] --> B[Remove form - needs memberRemoval.edit]
  B --> B1[Select active member, reason, date, remarks]
  B1 --> B2[Confirm]
  B2 --> B3[PATCH /members/:id/remove -> status Removed, reason, date, removed by]
  A --> C[Removed list: filters]
  C --> D[Restore - needs memberRestoration.manage]
  D --> D1[Restoration note -> confirm]
  D1 --> D2[POST /members/:id/restore -> status Active, history entry]
  B3 --> L[Log]
  D2 --> L
```

- **Reasons:** long-term non-renewal; relocated to another district; retirement / voluntary exit; disciplinary action.
- **Rules:**
  - A removed member keeps their ID and full history. Nothing is deleted.
  - Removed members are excluded from counts, alerts and the subscription report for later years.

### F18. Documents

```mermaid
flowchart TD
  A[Document Management] --> B{Scope}
  B -- Union --> C[Category: registration docs / official notices / administrative / membership-related]
  B -- Member --> D[Select member]
  C --> E[Title, description, file PDF/JPG/PNG]
  D --> E
  E --> F[POST /documents multipart -> store file -> record]
  A --> G[List with filters -> preview / download / delete if permitted]
```

- **Backend:**
  - Store files in a private storage location: a folder outside the web root, or object storage.
  - Download through a permission-checked endpoint.
  - Enforce size and type limits.
  - Optionally virus-scan uploads.

### F19. Notifications and announcements

```mermaid
flowchart TD
  E1[Member registered] --> N[(Notifications)]
  E2[Payment / renewal / donation / removal] --> N
  E3[Nightly job: renewals due, WB expiring] --> N
  E4[Admin posts announcement] --> N
  N --> B[Header bell: unread count]
  N --> P[Notification Centre: all / unread, mark read, mark all read, open target module]
```

- **Prototype:** only member registration and announcements create notifications. The other types exist in sample data only.
- **Backend:** generate each type from the events above. Read status is tracked **per user**. **Decision D10:** SMS or WhatsApp to members is not in scope unless the client asks.

### F20. Admin management and permissions

```mermaid
flowchart TD
  A[Admin Management - SA] --> B[Admin list: name, username, role, status, last login]
  B --> C[Create admin: name, username, mobile, email, role label, temp password]
  B --> D[Activate / deactivate]
  B --> E[Reset password]
  B --> F[Select admin -> permission matrix 19 x 7 checkboxes]
  F --> G[PUT /admins/:id/permissions -> takes effect at next request]
  A --> H[Activity monitor: full log]
```

- **Backend:**
  - SA permissions are fixed and cannot be edited.
  - Usernames must be unique.
  - Passwords are hashed.
  - Changes to permissions are themselves logged.

### F21. Settings

```mermaid
flowchart TD
  A[Settings] --> T1[Union profile: names, slogan, reg no, phones, email, website, addresses]
  A --> T2[Membership rules: fees, validity months, ID prefix, occupation list add/remove]
  A --> T3[Payment & bank: UPI ID, bank, account, IFSC, receipt prefix]
  A --> T4[Receipt & ID card: signatory name/title, header note read-only, footer note]
  A --> T5[General & security: default language, change password]
  T1 --> S[Save Configuration -> PUT /settings -> log]
  T2 --> S
  T3 --> S
  T4 --> S
```

- **Rules:**
  - The receipt header note is fixed text required by the client and cannot be edited.
  - Changing the ID prefix only affects new members, never existing IDs.
  - Removing an occupation hides it from the dropdown. Existing members keep their value.

### F22. Help & support

- Usage guide, FAQ, contact details, and a "submit support request" form.
- **Prototype:** the form shows a success message but sends nothing.
- **Decision D11:** where should requests go (email address, ticket list)? Until then the form can send an email to the union address.

---

## 5. End-to-end lifecycles

### 5.1 Member status

```mermaid
stateDiagram-v2
  [*] --> Active: Registered (ID issued)
  Active --> Inactive: Edit status
  Inactive --> Active: Edit status
  Active --> Removed: Remove (reason, date)
  Inactive --> Removed: Remove
  Removed --> Active: Restore (note)
```

### 5.2 Member payment status (calculated)

```mermaid
stateDiagram-v2
  [*] --> Paid: Subscription paid (validity = date + 12 months)
  Paid --> Upcoming: 60 days before due date
  Upcoming --> Pending: due date reached
  Pending --> Expired: more than 30 days after due date
  Upcoming --> Paid: new subscription paid
  Pending --> Paid: new subscription paid
  Expired --> Paid: new subscription paid
```

### 5.3 Welfare Board registration

```mermaid
stateDiagram-v2
  [*] --> Active: Registered (next = date + 5y - 1d)
  Active --> ExpiringSoon: 90 days or less left
  ExpiringSoon --> RenewalDue: next renewal date reached
  RenewalDue --> Expired: more than 30 days after
  ExpiringSoon --> Active: renewal recorded
  RenewalDue --> Active: renewal recorded
  Expired --> Active: renewal recorded
```

### 5.4 Money flow

```mermaid
flowchart LR
  REG[Registration payment] --> R[(Receipts)]
  SUB[Annual subscription] --> R
  PAY[Payment & Receipt tab] --> R
  DON[Donation] --> R
  OTH[Other payment] --> R
  R --> INC[Income ledger]
  EXP[(Expenses)] --> BAL[Balance = income - expenses]
  INC --> BAL
  R --> RPT[Reports / Dashboard / Annual Subscription Report]
  EXP --> RPT
```

---

## 6. Proposed database design

One table per concept. Donations and other payments are **not** stored twice. The prototype's separate "renewals" list becomes a query over receipts.

```mermaid
erDiagram
  ADMIN_USERS ||--o{ ADMIN_PERMISSIONS : has
  ADMIN_USERS ||--o{ ACTIVITY_LOGS : performs
  MEMBERS ||--o| WELFARE_RECORDS : has
  WELFARE_RECORDS ||--o{ WELFARE_RENEWALS : history
  MEMBERS ||--o{ RECEIPTS : pays
  MEMBERS ||--o{ DOCUMENTS : owns
  MEMBERS ||--o{ MEMBER_STATUS_EVENTS : history
  OCCUPATIONS ||--o{ MEMBERS : "used by"
  ADMIN_USERS ||--o{ RECEIPTS : records
  ADMIN_USERS ||--o{ EXPENSES : records
  NOTIFICATIONS ||--o{ NOTIFICATION_READS : "read by"
  ADMIN_USERS ||--o{ NOTIFICATION_READS : reads
```

| Table | Key columns | Notes |
|---|---|---|
| `admin_users` | id, name, username (unique), password_hash, mobile, email, role_label, role_type (`super_admin` / `sub_admin`), status, last_login_at | — |
| `admin_permissions` | user_id, module_key, action | One row per allowed action. Not needed for SA. |
| `settings` | single row: all `UnionSettings` fields | Logo stored as a file path |
| `occupations` | id, name_en, name_ta, is_active | Seeded from the 12 defaults |
| `counters` | name (`member`, `RCP-20261216`, …), last_value | Updated under a row lock, or use DB sequences |
| `members` | id (`MPLU00001`, PK), all member fields (§F3), status, joining_date, last_renewal_date, renewal_due_date, validity_end_date, photo_path, created_by, created_at, updated_at | Aadhaar: see D8 |
| `member_status_events` | id, member_id, event (`removed` / `restored` / `status_changed`), date, reason, note, by_user | Replaces `removedDate` / `restorationHistory` |
| `welfare_records` | member_id (PK/FK), reg_number, category, original_reg_date, last_renewal_date, next_renewal_date, remarks | — |
| `welfare_renewals` | id, member_id, renewal_date, next_renewal_date, recorded_on, recorded_by | — |
| `receipts` | id, receipt_number (unique), date, kind (`admission_subscription` / `donation` / `other`), member_id (null for outside donors), payer_name, payer_mobile, admission_fee, annual_subscription, welfare_fund, period_from, period_to, other_category, description, amount, method, reference_no, remarks, is_correction, corrects_receipt_number, cancelled_at, cancelled_by, cancel_reason, recorded_by, created_at | Unique `(member_id, period_from)` where annual_subscription > 0 and not a correction and not cancelled |
| `expenses` | id, date, category, description, amount, method, bill_path, remarks, recorded_by, deleted_at | Soft delete |
| `documents` | id, scope, member_id, name, category, description, file_path, mime, size_bytes, uploaded_by, uploaded_at, deleted_at | — |
| `notifications` | id, type, title_en, title_ta, message_en, message_ta, target_module, created_at | — |
| `notification_reads` | notification_id, user_id, read_at | Read status per user |
| `activity_logs` | id, at, user_id, role, module, action_en, action_ta, entity, entity_id | Append-only |
| `id_cards` | member_id, serial, issued_at, verify_token | For QR verification and re-issue |

---

## 7. API endpoints (REST outline)

| Area | Method and path | Purpose | Permission |
|---|---|---|---|
| Auth | `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `POST /auth/change-password` | Session | — |
| Dashboard | `GET /dashboard?from&to&q` | Cards, charts, recent lists | dashboard.view |
| Members | `GET /members?q&district&status&paymentStatus&from&to&page` | List | memberList.view |
| | `GET /members/next-id` | Preview the next ID | memberRegistration.add |
| | `POST /members` (multipart: member + optional payment + welfare + files) | Register, all in one transaction | memberRegistration.add |
| | `GET /members/:id`, `PATCH /members/:id` | Profile, edit (ID cannot be changed) | memberList.view / memberProfileEdit.edit |
| | `POST /members/:id/remove`, `POST /members/:id/restore` | Archive / restore | memberRemoval.edit / memberRestoration.manage |
| | `GET /members/:id/subscriptions` | Year-wise Paid / Pending | membershipRenewal.view |
| Occupations | `GET /occupations`, `POST /occupations`, `DELETE /occupations/:id` | List management | applicationSettings.edit (add during registration: memberRegistration.add) |
| Welfare | `GET /welfare?filters`, `GET /welfare/summary` | List, dashboard cards, alerts | welfareBoard.view |
| | `PUT /welfare/:memberId`, `POST /welfare/:memberId/renewals` | Register or edit, renew | welfareBoard.add / edit |
| Receipts | `POST /subscriptions` (particulars, period, `correction: true`) | Subscription receipt; correction for SA only | membershipRenewal.add |
| | `POST /payments` | Payment & Receipt tab | paymentCollection.add |
| | `GET /receipts?kind&member&from&to&q&page`, `GET /receipts/:number` | Register, view or print | paymentCollection.view |
| | `POST /receipts/:number/cancel` (D7) | Cancel with a reason; for SA only | — |
| Donations | `POST /donations`, `GET /donations?filters` | — | donationCollection |
| Other payments | `POST /other-payments`, `PATCH /other-payments/:id`, `GET /other-payments` | — | paymentCollection |
| Income | `GET /income?filters` | Ledger and totals | incomeManagement.view |
| Expenses | `GET/POST /expenses`, `PATCH/DELETE /expenses/:id` (multipart bill) | — | expenseManagement.* |
| Reports | `GET /reports/:group/:report?filters`, `GET /reports/annual-subscription?year&scope&...` | — | reportsAccess.view (+ export) |
| Documents | `GET/POST /documents`, `GET /documents/:id/file`, `DELETE /documents/:id` | — | documentManagement.* |
| Notifications | `GET /notifications`, `POST /notifications/:id/read`, `POST /notifications/read-all`, `POST /announcements` | — | notificationAccess |
| Admins | `GET/POST /admins`, `PATCH /admins/:id`, `PUT /admins/:id/permissions`, `POST /admins/:id/reset-password` | — | SA only |
| Activity | `GET /activity-logs?filters` | — | SA |
| Settings | `GET /settings`, `PUT /settings` | — | applicationSettings |
| ID card | `POST /members/:id/id-card` (re-issue) | — | idCardGeneration |
| Public | `GET /verify/:memberId?s=token` | QR verification, limited fields | none |

**Frontend change:** add a small API client and replace each `set…` state update in `App.tsx` with the matching call. Screens, layouts and print templates stay as approved.

---

## 8. Prototype logic that must change in the backend

| # | Issue | Risk if deployed as is | Correction |
|---|---|---|---|
| 1 | No storage. All data lives in browser memory. | Everything is lost on reload | Database (§6) |
| 2 | Login accepts anything. Demo passwords are pre-filled. Header has a demo role switch. | Anyone gets full access | Real authentication (F1). Remove the demo shortcuts. |
| 3 | Permissions are checked only in the browser | They can be bypassed | Check them on every endpoint (§1) |
| 4 | Membership ID = highest + 1, in the browser | Duplicate IDs when two users register at once | Database sequence in the same transaction (§3.1) |
| 5 | Receipt number counter = count of all payments + 1 | Duplicates; numbers don't restart each day | Per-day counter, unique constraint |
| 6 | Fixed "today" = 16-12-2026 (`TODAY`, plus `'2026-12-16'` in the dashboard, restore date and receipt default) | Wrong statuses and dates | Server date. Remove the constants. |
| 7 | Dashboard monthly chart uses fixed sample numbers | Misleading figures | Calculate from data |
| 8 | Donations and other payments are saved twice | Double counting and mismatches | Single `receipts` table |
| 9 | Duplicate-subscription check is done only in the UI | Duplicate receipts via the API | Unique index plus a server check (F8) |
| 10 | Uploaded files are not stored; only names are kept | Documents lost | File storage (F18) |
| 11 | The QR holds plain text; there is no verification page | The QR cannot be verified | Verification URL with a signed token (F5) |
| 12 | Activity log and notifications are created by the browser | Logs can be skipped or faked | Written by the server in the same transaction |
| 13 | Help request form sends nothing | Requests lost | Email or ticket list (D11) |
| 14 | Expense delete is permanent | Accounts lose their audit trail | Soft delete plus a log entry |

---

## 9. Development phases

```mermaid
flowchart LR
  P0[Phase 0<br/>Decisions & setup] --> P1[Phase 1<br/>Foundation]
  P1 --> P2[Phase 2<br/>Members]
  P2 --> P3[Phase 3<br/>Receipts & finance]
  P3 --> P4[Phase 4<br/>Welfare Board]
  P4 --> P5[Phase 5<br/>Reports, dashboard, alerts]
  P5 --> P6[Phase 6<br/>Data import, UAT, go-live]
```

| Phase | Scope | Done when |
|---|---|---|
| **0. Decisions & setup** | Answer D1–D11. Choose stack and hosting. Set up repository, dev / staging / production environments and database backups. | Decisions signed off; staging server reachable |
| **1. Foundation** | Database schema and migrations; auth (F1); admins and permissions (F20); settings and occupations (F21); activity log; API client in the frontend; server-side permission middleware | Login works with real users; Sub Admin sees only permitted modules, and the API refuses the rest |
| **2. Members** | Registration with ID sequence, payment, Welfare Board and files in one transaction (F3); list, profile, edit (F4); remove / restore (F17); documents (F18); ID card and public verification (F5) | Register → reload → member still there with the same ID; two parallel registrations get different IDs |
| **3. Receipts & finance** | Receipt counters; subscription with duplicate rule and SA correction (F8); payment tab (F7); receipt register (F9); pending renewals (F10); donations (F11); other payments (F12); income (F13); expenses with bills (F14) | Printed receipts match the approved layout; a duplicate year is refused by the API for a Sub Admin |
| **4. Welfare Board** | Records, renewals, statuses, alerts, badge (F6) | Client example 21-07-2021 → 21-09-2026 → 20-09-2031 reproduced from the database |
| **5. Reports, dashboard, notifications** | SQL aggregates for the dashboard (F2), the 24 reports (F15) and the Annual Subscription Report (F16); nightly job for statuses and alerts (F19) | Report totals reconcile with the receipt register |
| **6. Import, UAT, go-live** | Import existing members and receipts (keeping their IDs); security review (Aadhaar, uploads, HTTPS); client acceptance testing on staging; backup and restore drill; production deployment | Client sign-off; restore from backup tested |

**Testing in every phase:**

- Keep the existing unit tests.
- Add API tests for each rule in §3 and §8.
- Re-run the UI checks from the audit (both languages, three screen sizes, print output).

---

## 10. Decisions needed from the client before Phase 1

| # | Decision | Options / notes |
|---|---|---|
| D1 | **Who builds the backend** | This project team, or a separate backend team |
| D2 | **Technology and hosting** | Shared cPanel hosting → PHP + MySQL. VPS or cloud → Node.js (Express or NestJS) + PostgreSQL or MySQL. |
| D3 | **Existing records** | Paper or Excel registers to import? Keep the existing member numbers? |
| D4 | **Subscription period basis** | The prototype has two measures. The subscription *year* (2026–2027) is used on receipts and reports. Membership *validity* (payment date + 12 months) drives Paid / Pending / Expired. Which one defines whether a member is paid up? A calendar or financial year (April–March) is simpler. |
| D5 | **Receipt number format** | Keep `RCP` / `DON` / `OTH` + date + 3 digits with a per-day counter? Or a single yearly running number? |
| D6 | **Payment & Receipt tab** | Keep it alongside Annual Subscription, or route all member payments through the three-particular receipt? |
| D7 | **Wrong receipts** | The prototype only allows an extra "correction" receipt. Should a Super Admin also be able to **cancel** a receipt with a reason (kept, marked cancelled)? |
| D8 | **Aadhaar handling** | Store the full number encrypted with only the last 4 digits shown, or store the last 4 only. Confirm what UIDAI rules require of the union. |
| D9 | **Expense approval** | Is a second approval needed before an expense counts? |
| D10 | **Member messaging** | SMS or WhatsApp reminders for renewals? Not in the approved UI; it would be added scope. |
| D11 | **Help requests** | Which email address or list should support requests go to? |
| D12 | **Reporting year** | The dashboard defaults to the calendar year. Should reports use a financial year? |

---

*Prepared from the approved UI source code: `src/App.tsx`, `src/components/pages/*`, `src/utils/calculations.ts`, `src/types/union.ts`. When the UI and this document disagree, the approved UI's visible behaviour wins, except for the items in §8.*
