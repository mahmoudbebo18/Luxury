-- The client's request (11 Dec 2026): no member services for now, travel visas included. The service
-- stays in the table, hidden (the admin can show it again from Services); the page text is in the git
-- tags with-visas and with-legal-roadside (see luxury-plan.md).

update public.services set is_published = false where slug = 'visas';

-- Terms: drop the "services and limits" section and the line on service limits in company memberships.
update public.site_pages set
  body_ar = regexp_replace(replace(body_ar,
    E'\n- حدود الخدمات مرتبطة بالعضوية نفسها ولا تتجدد عند نقلها لموظف آخر.', ''),
    E'## الخدمات وحدودها\n.*?\n\n(?=## )', ''),
  body_en = regexp_replace(replace(body_en,
    E'\n- Service limits belong to the membership itself and do not reset when it is moved to another employee.', ''),
    E'## Services and limits\n.*?\n\n(?=## )', ''),
  updated_at = now()
where slug = 'terms';

-- Privacy and rules: no outside providers.
update public.site_pages set
  body_ar = replace(body_ar, E'\n- لتنفيذ الخدمات التي تطلبها، ونشارك مع مقدّم الخدمة ما يلزم لتنفيذ طلبك فقط.', ''),
  body_en = replace(body_en, E'\n- To deliver the services you request; we share with the provider only what is needed for your request.', ''),
  updated_at = now()
where slug = 'privacy';
update public.site_pages set
  body_ar = replace(body_ar, 'مع فريق النادي ومقدّمي الخدمات، ويحق للنادي إيقاف العضوية عند الإساءة أو إساءة استخدام الخدمات.', 'مع فريق النادي، ويحق للنادي إيقاف العضوية عند الإساءة أو إساءة استخدام العضوية.'),
  body_en = replace(body_en, 'treat the club''s team and providers with respect. The club may suspend a membership for abuse or misuse of the services.', 'treat the club''s team with respect. The club may suspend a membership for abuse or misuse of the membership.'),
  updated_at = now()
where slug = 'rules';
