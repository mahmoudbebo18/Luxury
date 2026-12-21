-- Legal pages for the discount membership (client request, 21 Dec 2026): what the membership includes,
-- how coupons work, what a partner sees, and a refund policy tied to coupons (no placeholders left).
-- The site_pages_version trigger keeps the previous text in site_page_versions.

update public.site_pages set
body_ar = $ar$## التعريفات
- **النادي:** The Luxury Club، المملوك والمُدار من مؤسسة ذا آي سي إي سي (سجل تجاري 7052651580).
- **العضو:** كل شخص لديه عضوية سارية، فردية أو عبر شركة.
- **الشريك:** جهة تجارية (مطعم أو مقهى أو فندق أو متجر أو غيرها) تقدّم خصومات لأعضاء النادي.

## ما تشمله العضوية
- خصومات وعروض وكوبونات خصم لدى شركاء النادي طوال مدة العضوية، وبطاقة عضوية رقمية برمز QR يتحقق منها الشريك.
- لا تشمل العضوية أي خدمات أخرى، ولا يبيع النادي منتجات أو خدمات نيابة عن الشركاء.

## العضوية
- مدة العضوية سنة ميلادية تبدأ من تاريخ الدفع، وقيمتها 699 ريالًا شاملة ضريبة القيمة المضافة.
- العضوية شخصية ولا يجوز نقلها أو مشاركة بيانات الدخول، عدا عضويات الشركات التي يديرها مسؤول الشركة وفق هذه الشروط.
- يقر العضو بأنه فوق 18 عامًا وبأن بياناته صحيحة.

## الخصومات والكوبونات
- يقدّم الشريك الخصم في متجره ومن خلال نقاط البيع الخاصة به، وفق شروط كل عرض من قيمة وتاريخ انتهاء.
- يُستخدم الكوبون مرة واحدة، ولا يُستبدل بالنقد، ولا يُنقل لشخص آخر، ويلزم أن تكون العضوية سارية عند استخدامه.
- المنتج أو الخدمة التي يشتريها العضو من الشريك وسعرها وجودتها مسؤولية الشريك نفسه.
- قد تتغير قائمة الشركاء والعروض من وقت لآخر.

## عضويات الشركات
- تنتهي جميع عضويات الشركة في تاريخ واحد، ويمكن نقل العضوية من موظف لآخر من لوحة الشركة.

## الدفع والتجديد
- يتم الدفع عبر بوابة دفع آمنة، ولا يحتفظ النادي ببيانات البطاقات.
- يُذكَّر العضو قبل انتهاء العضوية، والتجديد يُضاف إلى تاريخ الانتهاء الحالي.
- الاسترجاع وفق [سياسة الاسترجاع والإلغاء](/refund).

## أحكام عامة
- يحق للنادي تعديل هذه الشروط، ويُعلن التعديل على هذه الصفحة مع تاريخ آخر تحديث.
- تخضع هذه الشروط لأنظمة المملكة العربية السعودية.$ar$,
body_en = $en$## Definitions
- **The club:** The Luxury Club, owned and operated by The ICEC Est. (CR 7052651580)
- **Member:** anyone with an active membership, individual or through a company.
- **Partner:** a business (restaurant, café, hotel, store or other) that gives discounts to club members.

## What the membership includes
- Discounts, offers and discount coupons at the club's partners throughout the membership, and a digital membership card with a QR code that partners verify.
- The membership includes no other services, and the club does not sell products or services on behalf of partners.

## Membership
- A membership lasts one calendar year from the payment date and costs SAR 699 including VAT.
- A membership is personal and may not be transferred or shared, except company memberships managed by the company administrator under these terms.
- The member confirms they are over 18 and that their details are accurate.

## Discounts and coupons
- The partner gives the discount in its own store and through its own point of sale, under each offer's terms (value and expiry date).
- A coupon can be used once, cannot be exchanged for cash or passed to someone else, and needs an active membership when used.
- The product or service a member buys from a partner, its price and its quality are the partner's responsibility.
- Partners and offers may change from time to time.

## Company memberships
- All of a company's memberships end on the same date, and a membership can be moved from one employee to another from the company dashboard.

## Payment and renewal
- Payments are made through a secure payment gateway; the club does not store card details.
- Members are reminded before their membership ends, and a renewal is added to the current end date.
- Refunds follow the [refund and cancellation policy](/en/refund).

## General
- The club may update these terms; changes are published on this page with the last-updated date.
- These terms are governed by the laws of the Kingdom of Saudi Arabia.$en$
where slug = 'terms';

update public.site_pages set
body_ar = $ar$## البيانات التي نجمعها
الاسم، والبريد الإلكتروني، ورقم الجوال، والمدينة، وسجل الكوبونات التي وصلتك واستخدمتها (الشريك والتاريخ). ولعضويات الشركات: اسم الشركة وسجلها التجاري ورقمها الضريبي وبيانات المسؤول.

## كيف نستخدمها
- لإنشاء حسابك وتفعيل عضويتك وإرسال الإيصالات والتذكيرات.
- لإضافة كوبونات الخصم إلى حسابك، والتحقق من عضويتك عند الشريك حين تستخدم كوبونًا.

## مشاركة البيانات
لا نبيع بياناتك. عند مسح رمز بطاقتك يرى الشريك اسمك ورقم عضويتك وحالتها وتاريخ انتهائها واسم شركتك إن وُجد والكوبونات المتاحة لك، ولا يرى رقم جوالك أو بريدك. ونستعين بمزودي تقنية لتشغيل المنصة فقط: الاستضافة وقواعد البيانات، وإرسال البريد، وبوابة الدفع.

## الدفع
تتم المدفوعات عبر بوابة ماي فاتورة، ولا تمر بيانات بطاقتك بخوادمنا ولا نحتفظ بها.

## خصوصية عضويات الشركات
مسؤول الشركة يرى أسماء الموظفين وحالة عضوياتهم فقط، ولا يرى الكوبونات التي يستخدمها أي موظف.

## حقوقك
يمكنك تعديل بياناتك من حسابك في أي وقت، أو طلب حذف حسابك بمراسلتنا على info@the-luxury-club.com.$ar$,
body_en = $en$## What we collect
Your name, email address, mobile number, city, and the history of coupons you received and used (partner and date). For company memberships: the company name, CR number, VAT number and the administrator's details.

## How we use it
- To create your account, activate your membership, and send receipts and reminders.
- To add discount coupons to your account, and to verify your membership with a partner when you use a coupon.

## Sharing
We do not sell your data. When a partner scans your card it sees your name, membership number, status and end date, your company name if any, and your available coupons, never your mobile number or email. We use technical providers only to run the platform: hosting and database, email delivery and the payment gateway.

## Payments
Payments are processed by MyFatoorah. Your card details never pass through or stay on our servers.

## Company memberships
A company administrator sees employees' names and membership status only, never the coupons an employee uses.

## Your rights
You can update your details from your account at any time, or ask us to delete your account at info@the-luxury-club.com.$en$
where slug = 'privacy';

update public.site_pages set
body_ar = $ar$## قبل استخدام أي كوبون
يحق لك طلب إلغاء العضوية واسترداد المبلغ كاملًا خلال 7 أيام من تاريخ الدفع، بشرط عدم استخدام أي كوبون أو خصم من العضوية.

## بعد استخدام كوبون أو بعد المدة
لا يُسترد مبلغ العضوية بعد استخدام أي كوبون أو خصم، أو بعد انقضاء 7 أيام من الدفع، إلا إذا اقتضت الأنظمة خلاف ذلك.

## عضويات الشركات
يحق للشركة طلب استرداد قيمة العضويات التي لم تُفعَّل لأي موظف خلال 7 أيام من تاريخ الدفع. والعضويات المفعّلة يسري عليها ما سبق لكل عضوية على حدة.

## المبلغ المكرر أو الخاطئ
إذا دُفع المبلغ مرتين أو بقيمة غير صحيحة، راسلنا وسنعيد الفرق كاملًا بعد التحقق.

## طريقة الطلب
راسلنا على info@the-luxury-club.com برقم الطلب، ويُعاد المبلغ إلى وسيلة الدفع نفسها خلال 14 يوم عمل من الموافقة.$ar$,
body_en = $en$## Before using any coupon
You may cancel your membership and receive a full refund within 7 days of payment, provided no coupon or discount of the membership has been used.

## After using a coupon or after that period
The membership fee is not refundable once a coupon or discount has been used, or more than 7 days after payment, unless the law requires otherwise.

## Company memberships
A company may ask for a refund of memberships not activated for any employee within 7 days of payment. Activated memberships follow the rules above, each on its own.

## Duplicate or incorrect charges
If you were charged twice or the wrong amount, email us and we will return the difference in full after checking.

## How to request
Email info@the-luxury-club.com with your order number. Refunds go back to the original payment method within 14 working days of approval.$en$
where slug = 'refund';
