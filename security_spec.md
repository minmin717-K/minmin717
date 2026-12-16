# Security Specification: Personal KakaoStory Web Album

## 1. Data Invariants
1. Every story document at `/users/{userId}/stories/{storyId}` strictly belongs to the verified user whose `request.auth.uid == userId` and `data.ownerId == request.auth.uid`.
2. Every `storyId` and `userId` must match `^[a-zA-Z0-9_\-]+$` with length `1..128`.
3. `date` must strictly match `YYYY-MM-DD`, `content` is `<= 5000` chars, `location` is `<= 120` chars, and `photos` is a bounded list of `<= 10` strings (`<= 350000` chars each), with at least one of `content` or `photos` non-empty.
4. `createdAt` and `updatedAt` are strictly enforced against `request.time`; `id`, `ownerId`, and `createdAt` are immutable on update.

## 2. Adversarial Payloads ("Dirty Dozen")
1. Unauthenticated read/list on `/users/{userId}/stories` -> `PERMISSION_DENIED`
2. Authenticated user reading another user's `/users/{otherUid}/stories/{storyId}` -> `PERMISSION_DENIED`
3. Unverified email (`email_verified == false`) attempting write -> `PERMISSION_DENIED`
4. Spoofed `ownerId` (`ownerId != request.auth.uid`) -> `PERMISSION_DENIED`
5. Shadow field injection (`isAdmin: true` or `extraField: 1`) -> `PERMISSION_DENIED`
6. Mismatched `data.id != storyId` -> `PERMISSION_DENIED`
7. Oversized `storyId` (`> 128` chars) or invalid characters (`../foo`) -> `PERMISSION_DENIED`
8. Invalid `date` format (`"2026/12/15"` or `"yesterday"`) -> `PERMISSION_DENIED`
9. Oversized `photos` array (`11` items) or oversized element (`> 350000` chars) -> `PERMISSION_DENIED`
10. Non-string element inside `photos` (`[123]`) -> `PERMISSION_DENIED`
11. Mutating `createdAt` or `ownerId` during `update` -> `PERMISSION_DENIED`
12. Client-forged `updatedAt` != `request.time` -> `PERMISSION_DENIED`
