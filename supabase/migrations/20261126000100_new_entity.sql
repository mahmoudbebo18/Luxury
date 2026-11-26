-- Client request (2026-11-26): the club now runs under a new commercial registration,
-- and the legal service no longer says "confidential".

update public.app_settings
   set seller_name = 'مؤسسة ذا آي سي إي سي',
       seller_cr   = '7052651580';

update public.site_pages
   set body_ar = replace(body_ar, 'مؤسسة المسيلة لخدمات الأعمال', 'مؤسسة ذا آي سي إي سي (سجل تجاري 7052651580)'),
       body_en = replace(body_en, 'Al-Musaylah Business Services Est.', 'The ICEC Est. (CR 7052651580)')
 where body_ar like '%المسيلة%' or body_en like '%Musaylah%';

update public.services
   set features_ar = array_replace(features_ar, 'استشارات قانونية خاصة وسرية', 'استشارات قانونية خاصة'),
       features_en = array_replace(features_en, 'Private, confidential consultations', 'Private consultations')
 where slug = 'legal';

alter table public.app_settings alter column seller_name set default 'مؤسسة ذا آي سي إي سي';
