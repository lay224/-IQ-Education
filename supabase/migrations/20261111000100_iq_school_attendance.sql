-- =========================================================
-- IQ EDUCATION : PRESENCES ET ABSENCES
-- =========================================================

CREATE TABLE IF NOT EXISTS public.school_class_attendance (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id uuid NOT NULL
        REFERENCES public.school_classes(id) ON DELETE CASCADE,
    session_id uuid
        REFERENCES public.school_class_sessions(id) ON DELETE SET NULL,
    attendance_date date NOT NULL,
    taken_by uuid NOT NULL
        REFERENCES auth.users(id) ON DELETE RESTRICT,
    notes text NOT NULL DEFAULT '',
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS
    school_class_attendance_class_date_session_uidx
ON public.school_class_attendance (
    class_id,
    attendance_date,
    (COALESCE(session_id, '00000000-0000-0000-0000-000000000000'::uuid))
);

CREATE TABLE IF NOT EXISTS public.school_class_attendance_records (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    attendance_id uuid NOT NULL
        REFERENCES public.school_class_attendance(id) ON DELETE CASCADE,
    student_membership_id uuid NOT NULL
        REFERENCES public.school_memberships(id) ON DELETE CASCADE,
    status text NOT NULL
        CHECK (status IN ('present', 'absent', 'late', 'excused')),
    notes text NOT NULL DEFAULT '',
    marked_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (attendance_id, student_membership_id)
);

CREATE INDEX IF NOT EXISTS school_class_attendance_date_idx
ON public.school_class_attendance(attendance_date);

CREATE INDEX IF NOT EXISTS school_class_attendance_records_student_idx
ON public.school_class_attendance_records(student_membership_id);

ALTER TABLE public.school_class_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.school_class_attendance_records ENABLE ROW LEVEL SECURITY;

-- =========================================================
-- DROITS DE GESTION : ADMINISTRATEUR OU ENSEIGNANT AFFECTE
-- =========================================================

CREATE OR REPLACE FUNCTION public.iq_school_can_manage_attendance(
    p_class_id uuid
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $function$
    SELECT EXISTS (
        SELECT 1
        FROM public.school_classes c
        WHERE c.id = p_class_id
          AND (
              public.iq_school_is_admin(c.school_id)
              OR EXISTS (
                  SELECT 1
                  FROM public.school_class_teachers t
                  JOIN public.school_memberships m
                    ON m.id = t.membership_id
                  WHERE t.class_id = c.id
                    AND m.user_id = (SELECT auth.uid())
                    AND m.role = 'teacher'
                    AND m.status = 'approved'
              )
          )
    );
$function$;

REVOKE ALL ON FUNCTION public.iq_school_can_manage_attendance(uuid)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.iq_school_can_manage_attendance(uuid)
TO authenticated;

-- =========================================================
-- LECTURE DES FEUILLES DE PRESENCE
-- =========================================================

DROP POLICY IF EXISTS iq_attendance_header_select
ON public.school_class_attendance;

CREATE POLICY iq_attendance_header_select
ON public.school_class_attendance
FOR SELECT
TO authenticated
USING (
    public.iq_school_can_manage_attendance(class_id)
    OR public.iq_school_can_view_class(class_id)
);

DROP POLICY IF EXISTS iq_attendance_records_select
ON public.school_class_attendance_records;

CREATE POLICY iq_attendance_records_select
ON public.school_class_attendance_records
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.school_class_attendance a
        WHERE a.id = attendance_id
          AND public.iq_school_can_manage_attendance(a.class_id)
    )
    OR EXISTS (
        SELECT 1
        FROM public.school_memberships m
        WHERE m.id = student_membership_id
          AND m.user_id = (SELECT auth.uid())
          AND m.role = 'student'
          AND m.status = 'approved'
    )
);

-- Les écritures directes sont interdites.
REVOKE ALL ON public.school_class_attendance
FROM anon, authenticated;

REVOKE ALL ON public.school_class_attendance_records
FROM anon, authenticated;

GRANT SELECT ON public.school_class_attendance
TO authenticated;

GRANT SELECT ON public.school_class_attendance_records
TO authenticated;

-- =========================================================
-- ENREGISTREMENT SECURISE D'UNE FEUILLE DE PRESENCE
-- =========================================================

CREATE OR REPLACE FUNCTION public.iq_school_save_attendance(
    p_class_id uuid,
    p_attendance_date date,
    p_session_id uuid,
    p_records jsonb,
    p_notes text DEFAULT ''
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    v_user_id uuid;
    v_school_id uuid;
    v_attendance_id uuid;
    v_record jsonb;
    v_membership_id uuid;
    v_status text;
    v_notes text;
    v_roster_count integer;
    v_input_count integer;
    v_seen uuid[] := ARRAY[]::uuid[];
BEGIN
    v_user_id := auth.uid();

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentification requise.';
    END IF;

    IF p_class_id IS NULL OR p_attendance_date IS NULL THEN
        RAISE EXCEPTION 'Classe et date obligatoires.';
    END IF;

    IF p_records IS NULL OR jsonb_typeof(p_records) <> 'array' THEN
        RAISE EXCEPTION 'La liste des présences est invalide.';
    END IF;

    SELECT c.school_id
    INTO v_school_id
    FROM public.school_classes c
    WHERE c.id = p_class_id;

    IF v_school_id IS NULL THEN
        RAISE EXCEPTION 'Classe introuvable.';
    END IF;

    IF NOT public.iq_school_can_manage_attendance(p_class_id) THEN
        RAISE EXCEPTION 'Tu ne peux pas gérer les présences de cette classe.';
    END IF;

    IF p_session_id IS NOT NULL AND NOT EXISTS (
        SELECT 1
        FROM public.school_class_sessions s
        WHERE s.id = p_session_id
          AND s.class_id = p_class_id
    ) THEN
        RAISE EXCEPTION 'La séance sélectionnée ne correspond pas à cette classe.';
    END IF;

    SELECT count(*)::integer
    INTO v_roster_count
    FROM public.school_class_students cs
    JOIN public.school_memberships m
      ON m.id = cs.membership_id
    WHERE cs.class_id = p_class_id
      AND m.school_id = v_school_id
      AND m.role = 'student'
      AND m.status = 'approved';

    v_input_count := jsonb_array_length(p_records);

    IF v_roster_count = 0 THEN
        RAISE EXCEPTION 'Aucun élève approuvé n''est inscrit dans cette classe.';
    END IF;

    IF v_input_count <> v_roster_count THEN
        RAISE EXCEPTION 'La liste doit contenir tous les élèves actuellement inscrits.';
    END IF;

    -- Vérification de chaque élève et de chaque statut.
    FOR v_record IN
        SELECT value FROM jsonb_array_elements(p_records)
    LOOP
        IF jsonb_typeof(v_record) <> 'object' THEN
            RAISE EXCEPTION 'Une entrée de présence est invalide.';
        END IF;

        v_membership_id := NULLIF(v_record->>'membership_id', '')::uuid;
        v_status := v_record->>'status';
        v_notes := COALESCE(v_record->>'notes', '');

        IF v_membership_id IS NULL THEN
            RAISE EXCEPTION 'Identifiant d''élève manquant.';
        END IF;

        IF v_status NOT IN ('present', 'absent', 'late', 'excused') THEN
            RAISE EXCEPTION 'Statut de présence invalide.';
        END IF;

        IF v_membership_id = ANY(v_seen) THEN
            RAISE EXCEPTION 'Un élève apparaît plusieurs fois.';
        END IF;

        v_seen := array_append(v_seen, v_membership_id);

        IF NOT EXISTS (
            SELECT 1
            FROM public.school_class_students cs
            JOIN public.school_memberships m
              ON m.id = cs.membership_id
            WHERE cs.class_id = p_class_id
              AND cs.membership_id = v_membership_id
              AND m.school_id = v_school_id
              AND m.role = 'student'
              AND m.status = 'approved'
        ) THEN
            RAISE EXCEPTION 'Un élève fourni ne fait pas partie de cette classe.';
        END IF;
    END LOOP;

    IF cardinality(v_seen) <> v_roster_count THEN
        RAISE EXCEPTION 'La liste des élèves est incomplète.';
    END IF;

    INSERT INTO public.school_class_attendance (
        class_id,
        session_id,
        attendance_date,
        taken_by,
        notes,
        updated_at
    )
    VALUES (
        p_class_id,
        p_session_id,
        p_attendance_date,
        v_user_id,
        COALESCE(p_notes, ''),
        now()
    )
    ON CONFLICT (
        class_id,
        attendance_date,
        (COALESCE(session_id, '00000000-0000-0000-0000-000000000000'::uuid))
    )
    DO UPDATE SET
        taken_by = EXCLUDED.taken_by,
        notes = EXCLUDED.notes,
        updated_at = now()
    RETURNING id INTO v_attendance_id;

    FOR v_record IN
        SELECT value FROM jsonb_array_elements(p_records)
    LOOP
        v_membership_id := (v_record->>'membership_id')::uuid;
        v_status := v_record->>'status';
        v_notes := COALESCE(v_record->>'notes', '');

        INSERT INTO public.school_class_attendance_records (
            attendance_id,
            student_membership_id,
            status,
            notes,
            marked_at
        )
        VALUES (
            v_attendance_id,
            v_membership_id,
            v_status,
            v_notes,
            now()
        )
        ON CONFLICT (attendance_id, student_membership_id)
        DO UPDATE SET
            status = EXCLUDED.status,
            notes = EXCLUDED.notes,
            marked_at = now();
    END LOOP;

    RETURN v_attendance_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.iq_school_save_attendance(
    uuid, date, uuid, jsonb, text
) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.iq_school_save_attendance(
    uuid, date, uuid, jsonb, text
) TO authenticated;

COMMENT ON TABLE public.school_class_attendance IS
'Feuilles de présence par classe, date et séance.';

COMMENT ON TABLE public.school_class_attendance_records IS
'Statuts individuels des élèves pour une feuille de présence.';


