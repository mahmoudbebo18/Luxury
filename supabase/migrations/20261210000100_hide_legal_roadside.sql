-- The client's request (10 Dec 2026): stop offering the two services that depend on outside providers
-- (legal consultations, roadside assistance) and keep travel visas only. The services stay in the
-- table, hidden, so the admin can show them again from Services; the old page text is in the git tag
-- with-legal-roadside (see luxury-plan.md).

update public.services set is_published = false where slug in ('legal', 'roadside');

update public.site_pages set
  body_ar = replace(replace(replace(replace(body_ar,
    E'\n- **مقدّم الخدمة:** الجهة المتعاقدة مع النادي التي تنفّذ الخدمة (مكتب محاماة، شركة مساعدة على الطريق، مكتب تأشيرات).', ''),
    E'- **الاستشارات القانونية:** [عدد الاستشارات وخدمات ناجز المشمولة سنويًا].\n', ''),
    E'- **المساعدة على الطريق:** [عدد الطلبات، والنطاق الجغرافي، وما يشمله السحب].\n', ''),
    '- دور النادي التنسيق مع مقدّمي الخدمات، ومسؤولية جودة الخدمة على مقدّمها وفق اتفاقه مع النادي.',
    '- يقدّم النادي الخدمة بنفسه عبر فريقه، وقرار منح التأشيرة للسفارة وحدها.'),
  body_en = replace(replace(replace(replace(body_en,
    E'\n- **Provider:** the party contracted by the club to deliver a service (law firm, roadside assistance company, visa office).', ''),
    E'- **Legal consultations:** [number of consultations and Najiz services included per year].\n', ''),
    E'- **Roadside assistance:** [number of requests, coverage area, what towing includes].\n', ''),
    '- The club coordinates with providers; each provider is responsible for the quality of its service under its agreement with the club.',
    '- The club delivers the service itself through its own team; the decision to grant a visa rests with the embassy alone.'),
  updated_at = now()
where slug = 'terms';
