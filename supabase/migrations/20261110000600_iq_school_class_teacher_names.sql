BEGIN;

CREATE OR REPLACE FUNCTION public.iq_school_get_class_teachers(
    p_class_id uuid
)
RETURNS TABLE (
    assignment_id uuid,
    display_name text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
    SELECT
        ct.id AS assignment_id,
        COALESCE(
            NULLIF(
                BTRIM(
                    pg_catalog.concat_ws(
                        ' ',
                        NULLIF(BTRIM(p.first_name), ''),
                        NULLIF(BTRIM(p.last_name), '')
                    )
                ),
                ''
            ),
            'Enseignant'
        ) AS display_name
    FROM public.school_class_teachers AS ct
    JOIN public.school_memberships AS m
        ON m.id = ct.membership_id
    JOIN public.school_classes AS c
        ON c.id = ct.class_id
    LEFT JOIN public.profiles AS p
        ON p.id = m.user_id
    WHERE ct.class_id = p_class_id
      AND m.role = 'teacher'
      AND m.status = 'approved'
      AND (SELECT auth.uid()) IS NOT NULL
      AND (
          public.iq_school_is_admin(c.school_id)
          OR public.iq_school_can_view_class(p_class_id)
      )
    ORDER BY display_name;
$function$;

REVOKE ALL ON FUNCTION public.iq_school_get_class_teachers(uuid)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.iq_school_get_class_teachers(uuid)
TO authenticated;

COMMIT;
