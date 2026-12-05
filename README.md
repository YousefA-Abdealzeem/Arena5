# جولنا | GOALNA — كل ملاعب الصعيد في مكان واحد

منصة حجز ملاعب كرة القدم (Angular 17). مقسومة لـ 3 لوحات: **اللاعب (User)** و**صاحب الملعب (Owner)** و**Super Admin**.

## التشغيل
```bash
npm install
npm start          # ثم افتح http://localhost:4200
```

## حسابات تجريبية (كلمة السر: 123456)
| الدور | الموبايل |
|---|---|
| لاعب | 01000000001 |
| صاحب ملعب | 01000000002 |
| Super Admin | 01000000000 |

النسخة الحالية تعمل **بدون باك إند** (`environment.useMock = true`): البيانات وهمية ومحفوظة في المتصفح، ويمكن إعادتها من Super Admin ← الإعدادات.

## هيكل المشروع
```
src/app/
├── core/            models, seed (بيانات تجريبية), store.service, auth.service, guards, interceptors
├── shared/          pipes (hour, egp, arDate) + مكونات مشتركة (status, stat, field-card, toasts)
└── features/
    ├── auth/        login, register, forgot-password
    ├── user/        /home
    ├── owner/       /owner
    └── admin/       /admin
```

## خريطة الصفحات
**User — `/home`**: الرئيسية · fields · fields/:id · booking/:fieldId · my-bookings · matches · matches/new · matches/:id · tournaments · tournaments/:id · my-team · profile · about · contact

**Owner — `/owner`**: dashboard · calendar · bookings · fields · profile · offers · earnings · reviews · staff · verification · tournaments · settings (+ زر «حجز تليفوني» ثابت في كل الصفحات)

**Admin — `/admin`**: overview · approvals · fields · locations · users · bookings · finance · tournaments · complaints · reviews · promotions · analytics · settings

## الحماية (Guards)
`/owner` للمالك فقط، `/admin` للأدمن فقط، وصفحات الحجز والحجوزات والفريق والملف الشخصي تتطلب تسجيل دخول. محاولة دخول دور لمنطقة غيره تحوّله لصفحته الرئيسية (`HOME_BY_ROLE` في `auth.service.ts`).

## الربط بباك إند حقيقي
1. في `environments/environment.ts` اجعل `useMock: false` وضع `apiUrl`.
2. `auth.service.ts` جاهز لـ `POST /auth/login` و`/auth/register`.
3. كل عمليات البيانات في `core/services/store.service.ts`؛ استبدل دوالها باستدعاءات `HttpClient`.

## ما هو غير مكتمل (مقصود)
رفع الصور والمستندات الفعلي، بوابات الدفع الحقيقية، إشعارات واتساب، وOTP حقيقي — الواجهات جاهزة وتحتاج الربط بالخدمات.
# Arena5
