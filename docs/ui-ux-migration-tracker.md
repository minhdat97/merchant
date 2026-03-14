# UI/UX Migration Tracker - Merchant Parity (React)

## Project
- Source app: `/Users/dattm/Documents/bitcake/merchant`
- Target app: `/Users/dattm/Documents/bitcake/bo-ui-v2`
- Scope: Merchant parity only (no BO-admin compatibility)
- Strategy: Keep shadcn component primitives, redesign layout/interaction to differ from legacy merchant UI

## Success Criteria
- [ ] All merchant routes are available with parity behavior and API contract.
- [ ] BO-admin modules are removed from active codepath.
- [ ] Auth stack parity: login, register+OTP, forgot password, change password, KYC.
- [ ] Env is `REACT_APP_*`-only and runtime works in both development/production.
- [ ] `yarn lint` and `yarn build` pass.

## Route Scope (Source of Truth)
### Public routes
- `/dang-nhap`
- `/dang-ky`
- `/dat-lai-mat-khau/gui-otp`
- `/dat-lai-mat-khau/dat-lai`

### Protected routes
- `/thong-ke`
- `/thong-tin-tai-khoan`
- `/danh-sach-cua-hang`
- `/danh-sach-cua-hang/tao-cua-hang`
- `/danh-sach-cua-hang/chi-tiet-cua-hang`
- `/danh-sach-giao-dich`
- `/danh-sach-chi-ho`
- `/quan-ly-so-du`
- `/cong-tru-so-du`

## Module Scope (Merchant)
- Auth: `/account/login`, `/account`, `/account/register/sendOTP`, `/account/register`, `/account/kyc`, `/account/changePassword`, `/account/forgotPassword/sendOTP`, `/verifyOTP`, `/account/forgotPassword/resetPassword`, `/utility/upload`.
- Statistic: `/merchant/statistic`.
- Shop: `/merchant/shop/search`, `/merchant/shop/create`, `/merchant/shop/update`, `/category/list`.
- Payin: `/merchant/payment/search`, `/merchant/payment/detail`, `/merchant/payment/export`.
- Payout: `/merchant/payout/search`, `/merchant/payout/statistic`, `/merchant/payout/processReview`, `/merchant/payout/export`, `/merchant/payout/bo/create`, `/bank/list`, `/bank/detect`.
- Wallet: `/merchant/wallet/history`, `/merchant/wallet/balance`, `/merchant/wallet/export`.
- Balance adjust: `/merchant/wallet/bo/changeBalance`.
- Merchant account: `/merchant/search`, `/merchant/detail`, `PUT /merchant`, `/utility/setting/get`, `/merchant/get-integration-key`, `/merchant/create-integration-key`.
- Location: `/location`.

## Work Plan
### Phase 1 - Foundation
- [ ] Route/menu/auth guard pivot to merchant paths.
- [ ] Auth contract switch from `/staff/*` to `/account/*`.
- [ ] Env cleanup to `REACT_APP_*`-only.

### Phase 2 - Domain migration
- [ ] Statistic/payin/payout/history-wallet API contract switch to `/merchant/*`.
- [ ] Add new domains: `shop`, `balance`, `location`, `merchant-account`.
- [ ] Remove domains outside merchant scope.

### Phase 3 - UI/UX redesign
- [ ] Merchant shell rebrand (remove template external links and mock command items).
- [ ] Unified filter/form kit using shadcn primitives.
- [ ] Responsive validation for desktop/tablet/mobile.

### Phase 4 - Hardening
- [ ] Route smoke test.
- [ ] Auth flow smoke test.
- [ ] `yarn lint` and `yarn build`.

## Notes
- No backward compatibility with BO-admin route space.
- Export remains compatible with async `jobId` fallback to `/export` when backend returns queued export.

## Progress Updates
### 2026-03-12
- Updated `thong-ke` filter `shopId` from text input to `Select` fed by `/merchant/shop/search` (first 20 shops under current merchant).
- Added `thong-ke` shop statistics table with pagination (`page`) and merchant/date/shop filter parity.
- Updated statistic state handling to keep `shop itemTotal` for accurate pagination.
- Updated `quan-ly-so-du` filter `typeList` UI from checkbox group to `Select` while preserving API contract `typeList[]`.
- Fixed `danh-sach-giao-dich` status filter trigger width to full-width in responsive filter grid.
- Standardized shop filter UX with searchable combobox adapter across `thong-ke`, `danh-sach-cua-hang`, and `danh-sach-giao-dich`; selected value now prioritizes shop name display.
- Removed legacy sidebar promo notification and global site footer from the merchant shell.
- Removed page title text from `SiteHeader`; kept compact controls only.
- Added language switch (`VI`/`EN`) next to theme mode toggle in the header.
- Updated `SidebarInset` visual treatment with inset border + clipped rounded corners for clearer radius.
- Wired language switching to visible merchant shell texts (sidebar menu + key module titles) using locale-aware i18n lookup.

### 2026-03-13
- Added backend-state KYC gate based on `/account` (`accountInfo.merchantId`) with normalized auth status: `unknown|required|pending|verified`.
- Switched KYC navigation to soft-gate: no forced redirect to `/thong-tin-tai-khoan`; protected routes remain accessible with token guard.
- Implemented redesigned KYC onboarding UI in account page (shadcn primitives, non-legacy flow) and wired submit to `/account/kyc` + `/utility/upload`.
- Added KYC write-lock guard for core write actions: shop create/update, payout create/review, balance adjust submit, account profile/integration save.
- Added global soft-gate KYC banner in protected shell with status-aware copy (`required`, `pending`) and CTA to `/thong-tin-tai-khoan`.
- Added KYC locale keys in `en/vi` dictionaries for onboarding labels, hints, and validation messages.
