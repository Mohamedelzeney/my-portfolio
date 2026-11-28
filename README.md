# Mohamed Elzeny — Portfolio

React + TypeScript (TanStack Start) + Tailwind CSS + Supabase.
المشروع محتاج Node.js إصدار 22.12 أو أحدث.

## 1) قبل أي حاجة: صورتك

حط صورتك الشخصية في `public/mohamed-elzeny.jpg` (بنفس الاسم).
من غيرها مكان الصورة في الصفحة الرئيسية هيبقى فاضي.

## 2) التشغيل على جهازك

ملف `.env` الموجود متوصل بقاعدة البيانات الحالية.

```bash
npm install
npm run dev
```

للتأكد من نسخة الإنتاج: `npm run build` ثم `npm start`.

## 3) اختار قاعدة البيانات

### (أ) تفضل على القاعدة الحالية (الأسرع)

سيب قيم `.env` زي ما هي. المفروض عرض المشاريع والشهادات والصور ولوحة التحكم
يشتغلوا بالمفتاح العام. دول محتاجين `SUPABASE_SERVICE_ROLE_KEY` السري:

- فورم التواصل
- تحميل الـ CV
- تعيين أول admin (لو مفيش admin أصلاً)

وثائق Lovable اللي راجعتها مبتقولش إن المفتاح ده متاح في Lovable Cloud.
ولو مسحت الـ database من Lovable، البيانات والملفات والحسابات بتتمسح نهائياً.

### (ب) قاعدة Supabase خاصة بيك (استقلال كامل)

**لو عايز تنقل بياناتك الحالية:** اتبع دليل Lovable، لأنه بينقل الجداول والحسابات:
https://docs.lovable.dev/tips-tricks/external-deployment-hosting
(Export data ثم `pg_restore`، والملفات المرفوعة بتتحمل وتترفع لوحدها.)
في الحالة دي **متشغلش** `setup.sql`.

**لو هتبدأ من قاعدة فاضية:**

1. اعمل مشروع على https://supabase.com
2. افتح SQL Editor والصق محتوى `supabase/setup.sql` كله وشغله مرة واحدة.
3. حط قيم المشروع الجديد في `.env` (شوف `.env.example`).
4. افتح `/auth` واعمل حسابك وأكد الإيميل.
5. خلي حسابك admin من SQL Editor:

```sql
insert into public.user_roles (user_id, role)
select id, 'admin' from auth.users where email = 'YOUR_EMAIL'
on conflict do nothing;
```

6. اقفل تسجيل الحسابات الجديدة من إعدادات Authentication.
7. في Authentication → URL Configuration حط رابط موقعك.
8. ضيف مشاريعك وشهاداتك من `/admin`.

## 4) الرفع على Vercel

1. ارفع الكود على repository **جديد** (مش المربوط بـ Lovable).
2. في Vercel اعمل Import للـ repository.
3. ضيف المتغيرات في Settings → Environment Variables **قبل أول build**:

| المتغير | ملاحظة |
|---|---|
| `SUPABASE_URL` | مطلوب |
| `SUPABASE_PUBLISHABLE_KEY` | مطلوب |
| `VITE_SUPABASE_URL` | مطلوب (نفس قيمة `SUPABASE_URL`) |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | مطلوب (نفس قيمة المفتاح العام) |
| `SUPABASE_SERVICE_ROLE_KEY` | سري |
| `RESEND_API_KEY` | اختياري، لإشعارات الإيميل |
| `CONTACT_FROM_EMAIL` | اختياري |

4. اضغط Deploy.

## 5) إشعارات الإيميل

اعمل مفتاح من https://resend.com وحطه في `RESEND_API_KEY`.
المرسل الافتراضي `onboarding@resend.dev` تجريبي، وبيبعت لإيميل صاحب حساب Resend بس،
فسجل بنفس الإيميل المكتوب في `NOTIFY_TO` داخل `src/lib/contact.functions.ts`،
أو وثق دومين خاص بيك. من غير المفتاح الرسالة بتتحفظ في لوحة التحكم من غير إيميل.
