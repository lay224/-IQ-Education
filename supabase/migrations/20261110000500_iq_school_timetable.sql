-- =========================================================
-- IQ SCHOOL : EMPLOI DU TEMPS
-- Migration : 20261110000500
-- =========================================================

CREATE TABLE IF NOT EXISTS public.school_class_sessions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    class_id uuid NOT NULL
        REFERENCES public.school_classes(id)
        ON DELETE CASCADE,

    subject_id uuid NOT NULL
        REFERENCES public.school_class_subjects(id)
        ON DELETE RESTRICT,

    teacher_assignment_id uuid
        REFERENCES public.school_class_teachers(id)
        ON DELETE SET NULL,

    day_of_week smallint NOT NULL
        CHECK (day_of_week BETWEEN 1 AND 6),

    start_time time NOT NULL,
    end_time time NOT NULL,

    room text NOT NULL DEFAULT '',
    notes text NOT NULL DEFAULT '',

    created_by uuid NOT NULL
        REFERENCES auth.users(id),

    created_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT iq_school_session_valid_time
        CHECK (start_time < end_time)
);

CREATE INDEX IF NOT EXISTS
    idx_school_class_sessions_class_day
ON public.school_class_sessions (
    class_id,
    day_of_week,
    start_time
);

CREATE INDEX IF NOT EXISTS
    idx_school_class_sessions_teacher
ON public.school_class_sessions (
    teacher_assignment_id,
    day_of_week
);

-- =========================================================
-- VALIDATION DES SEANCES ET DES CHEVAUCHEMENTS
-- =========================================================

CREATE OR REPLACE FUNCTION
public.iq_school_validate_class_session()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
    v_school_id uuid;
    v_teacher_membership_id uuid;
BEGIN
    -- Vérifier que la classe existe
    SELECT school_id
    INTO v_school_id
    FROM public.school_classes
    WHERE id = NEW.class_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Classe introuvable.';
    END IF;

    -- Vérifier que la matière appartient à cette classe
    IF NOT EXISTS (
        SELECT 1
        FROM public.school_class_subjects
        WHERE id = NEW.subject_id
          AND class_id = NEW.class_id
    ) THEN
        RAISE EXCEPTION
            'La matière sélectionnée ne correspond pas à cette classe.';
    END IF;

    -- Vérifier l'affectation de l'enseignant
    IF NEW.teacher_assignment_id IS NOT NULL THEN

        SELECT membership_id
        INTO v_teacher_membership_id
        FROM public.school_class_teachers
        WHERE id = NEW.teacher_assignment_id
          AND class_id = NEW.class_id;

        IF NOT FOUND THEN
            RAISE EXCEPTION
                'Cet enseignant n''est pas affecté à cette classe.';
        END IF;

        IF NOT EXISTS (
            SELECT 1
            FROM public.school_memberships
            WHERE id = v_teacher_membership_id
              AND school_id = v_school_id
              AND role = 'teacher'
              AND status = 'approved'
        ) THEN
            RAISE EXCEPTION
                'L''enseignant doit être approuvé dans cet établissement.';
        END IF;
    END IF;

    -- Interdire les chevauchements dans la même classe
    IF EXISTS (
        SELECT 1
        FROM public.school_class_sessions AS existing
        WHERE existing.class_id = NEW.class_id
          AND existing.day_of_week = NEW.day_of_week
          AND existing.id <> NEW.id
          AND NEW.start_time < existing.end_time
          AND NEW.end_time > existing.start_time
    ) THEN
        RAISE EXCEPTION
            'Cette classe possède déjà une séance sur cet horaire.';
    END IF;

    -- Interdire les chevauchements pour le même enseignant
    IF v_teacher_membership_id IS NOT NULL AND EXISTS (
        SELECT 1
        FROM public.school_class_sessions AS existing
        JOIN public.school_class_teachers AS existing_teacher
          ON existing_teacher.id = existing.teacher_assignment_id
        WHERE existing_teacher.membership_id =
              v_teacher_membership_id
          AND existing.day_of_week = NEW.day_of_week
          AND existing.id <> NEW.id
          AND NEW.start_time < existing.end_time
          AND NEW.end_time > existing.start_time
    ) THEN
        RAISE EXCEPTION
            'Cet enseignant possède déjà un cours sur cet horaire.';
    END IF;

    RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION
public.iq_school_validate_class_session()
FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS
iq_validate_class_session
ON public.school_class_sessions;

CREATE TRIGGER iq_validate_class_session
BEFORE INSERT OR UPDATE
ON public.school_class_sessions
FOR EACH ROW
EXECUTE FUNCTION
public.iq_school_validate_class_session();

-- =========================================================
-- SECURITE RLS
-- =========================================================

ALTER TABLE public.school_class_sessions
ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS
"IQ School session visibility"
ON public.school_class_sessions;

CREATE POLICY "IQ School session visibility"
ON public.school_class_sessions
FOR SELECT
TO authenticated
USING (
    public.iq_school_can_view_class(class_id)
    OR public.iq_school_is_admin(
        (
            SELECT school_id
            FROM public.school_classes
            WHERE id = school_class_sessions.class_id
        )
    )
);

DROP POLICY IF EXISTS
"IQ School admins create sessions"
ON public.school_class_sessions;

CREATE POLICY "IQ School admins create sessions"
ON public.school_class_sessions
FOR INSERT
TO authenticated
WITH CHECK (
    public.iq_school_is_admin(
        (
            SELECT school_id
            FROM public.school_classes
            WHERE id = school_class_sessions.class_id
        )
    )
    AND created_by = (SELECT auth.uid())
);

DROP POLICY IF EXISTS
"IQ School admins update sessions"
ON public.school_class_sessions;

CREATE POLICY "IQ School admins update sessions"
ON public.school_class_sessions
FOR UPDATE
TO authenticated
USING (
    public.iq_school_is_admin(
        (
            SELECT school_id
            FROM public.school_classes
            WHERE id = school_class_sessions.class_id
        )
    )
)
WITH CHECK (
    public.iq_school_is_admin(
        (
            SELECT school_id
            FROM public.school_classes
            WHERE id = school_class_sessions.class_id
        )
    )
);

DROP POLICY IF EXISTS
"IQ School admins delete sessions"
ON public.school_class_sessions;

CREATE POLICY "IQ School admins delete sessions"
ON public.school_class_sessions
FOR DELETE
TO authenticated
USING (
    public.iq_school_is_admin(
        (
            SELECT school_id
            FROM public.school_classes
            WHERE id = school_class_sessions.class_id
        )
    )
);

-- Retirer les droits publics
REVOKE ALL PRIVILEGES
ON TABLE public.school_class_sessions
FROM anon;

REVOKE ALL PRIVILEGES
ON TABLE public.school_class_sessions
FROM authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.school_class_sessions
TO authenticated;

COMMENT ON TABLE public.school_class_sessions IS
'IQ School : séances et emploi du temps des classes';

