# Route Parity Checklist (Merchant)

Status key: `TODO` | `IN_PROGRESS` | `PASS` | `BLOCKED`

## Public routes
| Route | Module | Status | Notes |
|---|---|---|---|
| `/` | root redirect | IN_PROGRESS | Redirect to first accessible merchant route |
| `/dang-nhap` | auth | IN_PROGRESS | `/account/login` |
| `/dang-ky` | auth | TODO | Register + OTP |
| `/dat-lai-mat-khau/gui-otp` | auth | TODO | Forgot password step 1/2 |
| `/dat-lai-mat-khau/dat-lai` | auth | TODO | Forgot password step 3 |
| `*` | not-found | PASS | Catch-all available |

## Protected routes
| Route | Module | Required Scopes | Status | Notes |
|---|---|---|---|---|
| `/thong-ke` | thong-ke | `payment.getAll`, `payment.get` | IN_PROGRESS | `/merchant/statistic` |
| `/thong-tin-tai-khoan` | thong-tin-tai-khoan | authenticated + KYC onboarding entrypoint | IN_PROGRESS | Merchant profile/settings/integration + KYC onboarding |
| `/danh-sach-cua-hang` | cua-hang | `shop.getAll`, `shop.get` | TODO | `/merchant/shop/search` |
| `/danh-sach-cua-hang/tao-cua-hang` | cua-hang | `shop.getAll`, `shop.get` | TODO | `/merchant/shop/create` |
| `/danh-sach-cua-hang/chi-tiet-cua-hang` | cua-hang | `shop.getAll`, `shop.get` | TODO | `/merchant/shop/update` |
| `/danh-sach-giao-dich` | giao-dich | `payment.getAll`, `payment.get` | IN_PROGRESS | `/merchant/payment/search|detail|export` |
| `/danh-sach-chi-ho` | chi-ho | `payout.getAll`, `payout.get` | IN_PROGRESS | `/merchant/payout/*` |
| `/quan-ly-so-du` | quan-ly-so-du | `balance.getAll`, `balance.get` | IN_PROGRESS | `/merchant/wallet/history|balance|export` |
| `/cong-tru-so-du` | cong-tru-so-du | `balance.change` | TODO | `/merchant/wallet/bo/changeBalance` |

## Removed BO scope
| Legacy Route Space | Action |
|---|---|
| `/quan-ly-san-pham*` | Remove |
| `/quan-ly-danh-muc*` | Remove |
| `/quan-ly-tai-khoan*` | Remove |
| `/quan-ly-nhom-quyen*` | Remove |
| `/danh-sach-doi-tac*` | Remove |
| `/danh-sach-sao-ke*` | Remove |
| `/danh-sach-yeu-cau*` | Remove |
| `/danh-sach-de-xuat*` | Remove |
| `/nap-tien` | Remove |
| `/cau-hinh-he-thong` | Remove |

## Validation checklist
- [ ] Auth guard parity.
- [ ] Scope guard parity.
- [ ] Query param contract parity.
- [ ] Responsive behavior on desktop/tablet/mobile.
- [ ] Smoke flow per protected module.

## Latest Updates (2026-03-12)
- `/thong-ke`: filter `shopId` switched to merchant shop `Select` (`/merchant/shop/search`, limit 20), added shop-level statistics table + page query pagination.
- `/quan-ly-so-du`: `typeList` filter now uses `Select` UI while keeping request payload shape.
- `/danh-sach-giao-dich`: status filter trigger width fixed to full width.
- `/thong-ke`, `/danh-sach-cua-hang`, `/danh-sach-giao-dich`: shop filter unified to searchable combobox with name-first display.
- Merchant shell: removed sidebar notification + footer, added header language switch, and improved inset corner visibility with border/rounded clipping.
- Merchant i18n: locale switch now reflects immediately on sidebar menu labels and main titles of key merchant pages.

## Latest Updates (2026-03-13)
- KYC soft gate: accounts without `accountInfo.merchantId` are no longer forced to `/thong-tin-tai-khoan`; they can navigate protected routes normally.
- `/thong-tin-tai-khoan`: added new KYC onboarding tab and status-aware flow (`required`, `pending`, `verified`).
- Core write actions are KYC-locked while status is `required|pending`: shop create/update, payout create/review, balance change, account profile/integration save.
- Added global KYC status banner across protected shell with CTA to `/thong-tin-tai-khoan`.
