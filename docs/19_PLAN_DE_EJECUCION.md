# Execution plan

This is the implementation checklist for the complete platform. It does not replace
the business, UX, permissions, SQL, or architecture documents in `docs/01` through
`docs/19_base.md`; those documents remain the source of truth. `19_base.md` defines the
folder, dependency, and contract architecture; this document defines the delivery order.

## How to use this plan

1. Complete one module at a time and run its acceptance checks.
2. Run the security audit before starting the dependent module.
3. Do not turn a feature on merely because its screen exists. The UI reads
   `rpc_modulos_activos()` and the database remains the final authority.
4. Record an explicit decision when a task depends on a business rule that is still
   open. Do not invent the rule in the application.

## Delivery order

| Phase | Outcome | Canonical references |
|---|---|---|
| Foundation | Repository, database contract, access control, design system | P0-P3 |
| Stage 1 | Public directory, approved registration, QR credential, basic panel | `18_ARRANQUE_ETAPA_1.md` |
| Stage 2 | Financing, delivery, settlements, operational panel | P4-P10 |
| Cross-cutting | Edge functions, mobile/PWA, demo mode, launch controls | P11-P14 |

## 0. Governance and prerequisites

- [ ] Confirm the legal entity, privacy notice, consent text, retention policy, and
      legal review under Argentine personal-data rules.
- [ ] Resolve the open commercial decisions in `docs/00_INDICE.md` and `docs/16`:
      interest formula, salary-capacity basis, digital authorization, purchase orders,
      merchant agreements, source data, and two separate change approvers.
- [ ] Create isolated Supabase projects for production, development, and database tests.
- [ ] Define environment ownership, secret rotation, least-privilege dashboard access,
      backups, restore ownership, and incident contacts.
- [ ] Establish a reviewed release process: pull request, test evidence, security audit,
      migration plan, rollback plan, and change log.
- [ ] Prepare anonymized examples for the member roster and existing merchant data.

## 1. Foundation

### P0 — repository preparation

- [x] Strict Next.js App Router, Tailwind, linting, formatting, unit tests, and the
      `verificar` quality gate.
- [x] Environment variable template and secret checks.
- [x] Presentation-only currency and date formatting, plus the complete `MUTUAL_*`
      error dictionary.
- [x] Required directory structure and project documentation copy.
- [ ] Replace CSP `unsafe-inline` with a nonce-based policy before authenticated flows.

### P1 — database contract and data access

- [x] Copy production SQL as `001` through `007` without changing it.
- [x] Copy demo and database-test SQL as `008` and `009`, outside migrations.
- [x] Document application order, type generation, and hourly expiration scheduling.
- [ ] Generate and commit `src/lib/db.types.ts` from the applied Supabase project
      using `SUPABASE_PROJECT_REF=<project-ref> pnpm supabase:types`.
- [ ] Implement typed browser, server-cookie, and server-only admin clients.
- [ ] Implement one zod-validated wrapper for every documented `rpc_*` function;
      centralize error translation and prohibit direct operational-table writes.
- [ ] Configure and verify the hourly `fn_vencer_operaciones()` job.
- [ ] Run the SQL test suite in the isolated project and retain evidence of all 222
      successful checks.

### P2 — authentication, roles, and route protection

- [ ] Implement DNI/password entry for affiliates and merchant users using synthetic
      internal emails without displaying or persisting those emails.
- [ ] Implement staff email/password/TOTP with mandatory second factor and eight-hour
      inactivity reauthentication.
- [ ] Resolve roles and redirect users to affiliate, merchant, or staff areas; provide
      a selector for multiple roles.
- [ ] Protect route groups in middleware and server-side page/route checks.
- [ ] Expose permissions by capability, not role-name checks in components.
- [ ] Clean session, local storage, and service-worker cache on sign-out.
- [ ] Add generic rate-limited sign-in failures that never reveal DNI existence.

### P3 — design system and PWA shell

- [ ] Define accessible CSS tokens, light/dark modes, spacing, typography, radii, and
      status colors from `docs/03`.
- [ ] Build small reusable primitives: buttons, fields, cards, touch rows, installments,
      status badges, alerts, dialogs, paginated tables, date filters, and skeletons.
- [ ] Enforce labels, visible focus, AA contrast, and 48 px minimum touch targets.
- [ ] Build role layouts: affiliate bottom navigation, merchant bottom navigation, and
      staff sidebar with global search.
- [ ] Add the development-only `/diseno` component gallery.
- [ ] Add PWA manifest and a shell-only service worker that never caches database or
      Edge Function responses.

## 2. Stage 1 — identity and merchants

### E1-A — merchant extraction and import

- [ ] Build a reproducible Node extractor for all public merchant categories.
- [ ] Match the Hogar reference data exactly, preserve source text, and report missing
      contacts, images, discounts, and potential duplicates.
- [ ] Download and optimize images; produce validated JSON, seed SQL, and Storage
      manifest without overwriting manual corrections.
- [ ] Load development data and verify the public directory view.

### E1-B — public site

- [ ] Build public home, directory, merchant profile, organization, contact, privacy,
      affiliation, and merchant-adhesion entry points.
- [ ] Read only the anonymous directory and category views; never private tables.
- [ ] Add search, category filtering, 24-item pagination, optimized images, metadata,
      sitemap, and LocalBusiness structured data.
- [ ] Exclude financing, installments, interest, and promotions until their module is
      explicitly enabled.
- [ ] Meet the mobile performance budget from `docs/03`.

### E1-C — approved registration

- [ ] Implement affiliate and merchant application forms with only necessary fields,
      consent, zod validation, CAPTCHA, IP rate limits, and generic responses.
- [ ] Build the server function that creates requests without logging DNI or phone data.
- [ ] Build staff request queues, detail views, approval/rejection, photo upload, and
      controlled account activation.
- [ ] Ensure platform administrators cannot access affiliate applications.

### E1-D — QR credential and scanning

- [ ] Implement credential issuance and verification Edge Functions with short-lived
      signed tokens, authorization checks, and no DNI exposure to merchants.
- [ ] Build the affiliate credential view with renewal counter and high-brightness mode.
- [ ] Build the merchant scanner, manual DNI fallback, identity result, and invalid
      credential states.
- [ ] Register credential usage and show only name, photo, status, and cash discount.

### E1-E — basic staff panel

- [ ] Build dashboards for affiliates, merchants, content, roles, activity, audits, and
      module-status read-only view.
- [ ] Add roster and merchant imports with mapping, preview, row-level errors, and
      explicit confirmation.
- [ ] Enforce field-level privacy: platform administration cannot access salaries,
      receipts, or cash-purchase amounts.
- [ ] Add audited publishing controls and the merchant-content warning that financing
      cannot be advertised.

## 3. Stage 2 — financial workflow

### P4 — public site completion

- [ ] Complete public content migration, directory behavior, approved registration
      links, and SEO according to the Stage 1 implementation.

### P5 — affiliate application

- [ ] Build home, quotations, plan simulation, counteroffers, authorization signing,
      QR credential, installments, receipt upload, profile/family, notifications,
      purchases, and credential activity.
- [ ] Display only server/RPC results for quotas, total, CFT, capacity, and dates.
- [ ] Gate every financial, cash-purchase, and settlement-related element by active
      modules.

### P6 — merchant application

- [ ] Build scanner/identity, pending deliveries, quotations, withdrawal validation,
      invoice/delivery, history, team management, and conditionally enabled cash sales.
- [ ] Prevent merchants from seeing DNI, salary, limit, debt, or installments.
- [ ] Handle camera denial, poor connectivity, retries, and disabled monetary actions
      while offline.

### P7 — approvals and operations panel

- [ ] Build dashboard, approval queue, receipt verification, operations list and
      timeline, paper signatures, annulments, office budgets, and staff notices.
- [ ] Add 25-row pagination, server-side filtering, exports matching the filters, and
      capability-based access.

### P8 — people and merchant management

- [ ] Build affiliate/merchant records, controlled imports, photo handling, account
      activation, branches, effective inherited conditions, and public merchant profiles.
- [ ] Keep salary and receipt data behind explicit capabilities.

### P9 — payments and settlements

- [ ] Build merchant-payment dashboard, payment evidence, invoice resolution, monthly
      settlement generation, sending, deposit registration, reconciliation, exports,
      carryovers, and cent-exact checks.

### P10 — configuration and double control

- [ ] Build parameters, plans, promotions, control rules, calendar, templates, pending
      change review, roles/capabilities, audit, modules, exceptions by merchant, and
      credential activity.
- [ ] Ensure no person approves their own critical change and approved plan versions are
      cloned rather than edited.

## 4. Cross-cutting server and mobile work

### P11 — Edge Functions

- [ ] Implement OTP delivery, credential QR, credential verification, signed-photo
      access, operation expiration, affiliate activation, order QR/verification, and
      authorization PDF generation.
- [ ] Keep all service keys and signing secrets in server/Edge Function environments.
- [ ] Validate every input, authorize the caller, rate-limit abuse, and omit OTPs and
      personal data from logs.

### P12 — mobile/PWA capabilities

- [ ] Add install guidance, photo capture/compression, QR scanning with flashlight and
      manual fallback, push/inside-app/WhatsApp notifications, connectivity feedback,
      safe retries, and mobile application chrome.
- [ ] Never queue money or state-changing actions offline.

### P13 — demonstration mode

- [ ] Create fictional Auth users and load demo scenarios only in the demo project.
- [ ] Add an unavoidable demo banner controlled by a non-production-only setting.
- [ ] Add the guided demonstration, stage toggles, configuration comparison, and reset
      script; never market interest-free financing.

## 5. Release and operations

### P14 — security, quality, and production launch

- [ ] Add Playwright E2E coverage for all demo scenarios, permissions, and the full
      financial reconciliation flow.
- [ ] Perform repository-wide security review and close every critical/high finding.
- [ ] Enforce strict CSP/HSTS/CORS, upload-size limits, rate limits, and safe error
      monitoring without personal data.
- [ ] Enable automated backups and document a tested restore procedure.
- [ ] Verify scheduled expiration and OTP-delivery monitoring with alerts.
- [ ] Complete legal approval, business authorization acceptance, real-data validation,
      3-5-merchant pilot, one-to-two-company pilot, two parallel settlement cycles,
      paper contingency, confidentiality agreements, and demo-data removal.

## Module exit criteria

- [ ] Types, lint, unit tests, E2E tests relevant to the module, and production build
      pass through `pnpm verificar`.
- [ ] Database operations use typed RPC wrappers; no client money calculations or direct
      operational writes exist.
- [ ] New inputs are zod-validated and the interface maps every `MUTUAL_*` result to
      safe user copy.
- [ ] Permissions, module switches, accessibility, performance, and double-submit
      protection are reviewed.
- [ ] The security auditor records no open critical or high finding.
- [ ] The files changed, verification evidence, and deliberately deferred work are
      recorded before the next module begins.
