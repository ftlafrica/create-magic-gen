# Architecture Decisions

- Convex is the target primary database and auth platform; keep existing Lovable Cloud flows active until each area is migrated and verified.
- Every Convex query or mutation must authorize the caller and workspace server-side; never trust a client-supplied workspace ID alone.
- Enforce uniqueness in Convex mutations because indexes are not unique constraints; keep lifecycle and audit records append-only by policy.