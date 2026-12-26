# Security Specification — pinapple.company Firestore Rules

## 1. Data Invariants

1. **Enterprise Codes (`/enterpriseCodes/{codeId}`)**:
   - Every code document ID must match `^[A-Z0-9\-]+$` (length 8–64) and equal `data.code`.
   - Only verified admins (`request.auth.token.email_verified == true` and primary admin email or `/admins/{uid}` doc) may `list`, `create`, `update`, or `delete` codes.
   - Public visitors may only perform single-document `get` lookups for an exact high-entropy code they provide (no collection scraping).
   - `createdBy` and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
2. **Analytics Events (`/analyticsEvents/{eventId}`)**:
   - Strictly anonymous: only `eventType`, `page`, and `createdAt` keys are permitted (zero PII).
   - `eventType` is restricted to `page_view`, `download_standard`, `download_enterprise`, `enterprise_unlock`.
   - `page` is restricted to `/`, `/what-is-javator`, `/documentation`, `/enterprise`.
   - Public clients may only `create` valid events with `createdAt == request.time`; no `update`, `get`, or `list` access is granted to non-admins.
3. **Admin Users (`/admins/{userId}`)**:
   - Client writes are completely forbidden; only a verified admin can read their own record.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)

1. Unauthenticated `list` on `/enterpriseCodes` (code scraping attempt).
2. Signed-in non-admin `create` on `/enterpriseCodes/JVT-FAKE-1234-5678`.
3. Admin email spoof with `email_verified: false` creating `/enterpriseCodes/JVT-TEST-1234-5678`.
4. Admin `create` on `/enterpriseCodes/JVT-TEST-1234-5678` with mismatched `code: "OTHER-CODE"`.
5. Admin `create` on `/enterpriseCodes/JVT-TEST-1234-5678` with extra shadow field `isSuperAdmin: true`.
6. Admin `create` on `/enterpriseCodes/JVT-TEST-1234-5678` with spoofed `createdBy` UID.
7. Admin `create` on `/enterpriseCodes/JVT-TEST-1234-5678` with client-forged past `createdAt`.
8. Admin `update` on `/enterpriseCodes/JVT-TEST-1234-5678` mutating immutable `createdAt`.
9. Public `create` on `/analyticsEvents/evt_1` containing PII shadow field `email: "user@example.com"`.
10. Public `create` on `/analyticsEvents/evt_2` with invalid `eventType: "admin_override"`.
11. Unauthenticated `list` or `get` on `/analyticsEvents`.
12. Any client `create` or `update` on `/admins/{uid}` (self-assigned role escalation).
