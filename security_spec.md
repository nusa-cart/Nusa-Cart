# Security Specification — Nuscart Firestore Rules

## 1. Data Invariants
1. Every document in `/orders/{orderId}` must belong to a verified authenticated user (`userId == request.auth.uid`) on creation.
2. Initial `status` on create must strictly equal `'Menunggu Konfirmasi'`, and server timestamps (`request.time`) are mandatory for `createdAt` and `updatedAt`.
3. Customers cannot view, list, update, or delete orders belonging to another `userId` (PII protection for `customerName`, `customerPhone`, `shippingAddress`).
4. Customers cannot change order `status`, `userId`, `orderCode`, or `createdAt` after creation, and cannot edit orders once `status` leaves `'Menunggu Konfirmasi'`.
5. Only verified admin (`nusacart@gmail.com` with `email_verified == true` or explicit `/admins/{uid}` entry) can update order status or list all orders.
6. The `/admins/{uid}` collection is strictly read-only for admins and write-denied from client SDKs to prevent self-assigned privilege escalation.

## 2. Dirty Dozen Adversarial Payloads
1. Unauthenticated `create` to `/orders/ord_1` -> `PERMISSION_DENIED`.
2. Unverified email (`email_verified: false`) `create` to `/orders/ord_1` -> `PERMISSION_DENIED`.
3. Identity spoofing `create` where `userId != request.auth.uid` -> `PERMISSION_DENIED`.
4. Status shortcutting `create` with `status: "Selesai"` -> `PERMISSION_DENIED`.
5. Shadow field injection `create` adding `isDiscounted: true` -> `PERMISSION_DENIED`.
6. Oversized document ID (`orderId` > 128 chars or invalid chars) -> `PERMISSION_DENIED`.
7. Client timestamp spoofing (`createdAt != request.time`) -> `PERMISSION_DENIED`.
8. PII blanket read `get` or `list` on another user's `/orders/{orderId}` -> `PERMISSION_DENIED`.
9. Non-admin `update` attempting to change `status` to `"Dikirim"` -> `PERMISSION_DENIED`.
10. Customer `update` on an order already in `"Proses Jahit PO"` -> `PERMISSION_DENIED`.
11. Value poisoning `update` replacing `notes` with a 5KB string or wrong type -> `PERMISSION_DENIED`.
12. Privilege escalation `create` or `update` on `/admins/{uid}` -> `PERMISSION_DENIED`.
