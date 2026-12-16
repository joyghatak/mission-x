-- Mission X: Align inquiry eligibility with public listing visibility.
-- Prevent inquiries for inactive properties or listings
-- that are not eligible for public discovery.

CREATE OR REPLACE FUNCTION public.create_contact_inquiry(
    p_listing_unit_id uuid,
    p_message text DEFAULT NULL,
    p_contact_sharing_consent boolean DEFAULT false
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_uid uuid := auth.uid();
    v_name text;
    v_phone text;
    v_verified_at timestamptz;
    v_unit_active boolean;
    v_unit_available integer;
    v_property_id uuid;
    v_property_status public.publication_status;
    v_student_verification public.student_verification_status;
    v_count integer;
    v_inquiry_id uuid;
BEGIN
    IF v_uid IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    IF NOT private.has_role(v_uid, 'student'::public.app_role) THEN
        RAISE EXCEPTION 'Student role required';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = v_uid
          AND account_status <> 'active'
    ) THEN
        RAISE EXCEPTION 'This account is not active';
    END IF;

    SELECT display_name, phone, phone_verified_at, verification_status
    INTO v_name, v_phone, v_verified_at, v_student_verification
    FROM public.profiles
    WHERE id = v_uid;

    IF v_verified_at IS NULL OR v_phone IS NULL THEN
        RAISE EXCEPTION 'A verified phone number is required to contact an owner';
    END IF;

    IF v_student_verification = 'unverified' THEN
        RAISE EXCEPTION 'Student verification must be at least provisional before contacting an owner';
    END IF;

    SELECT
        lu.is_active,
        lu.available_inventory,
        lu.property_id,
        p.publication_status
    INTO
        v_unit_active,
        v_unit_available,
        v_property_id,
        v_property_status
    FROM public.listing_units lu
    JOIN public.properties p ON p.id = lu.property_id
    WHERE lu.id = p_listing_unit_id;

    IF NOT FOUND
       OR NOT v_unit_active
       OR v_unit_available < 1
       OR v_property_status <> 'published'
       OR NOT private.is_listing_unit_publicly_visible(p_listing_unit_id)
    THEN
        RAISE EXCEPTION 'This listing is not currently available for inquiries';
    END IF;

    IF private.owns_property(v_property_id) THEN
        RAISE EXCEPTION 'Owners cannot inquire about their own listing';
    END IF;

    -- Limit: 10 inquiries per user per India-local day.
    -- Serialize daily count checks to prevent concurrent bypass.
    PERFORM pg_advisory_xact_lock(
        hashtextextended(v_uid::text, 0)
    );

    SELECT COUNT(*)
    INTO v_count
    FROM public.contact_inquiries
    WHERE student_id = v_uid
      AND created_at >= (
          date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata')
          AT TIME ZONE 'Asia/Kolkata'
      );

    IF v_count >= 10 THEN
        RAISE EXCEPTION 'Daily inquiry limit reached';
    END IF;

    IF p_contact_sharing_consent AND v_phone IS NULL THEN
        RAISE EXCEPTION 'A verified phone number is required when consenting to share contact details';
    END IF;

    INSERT INTO public.contact_inquiries (
        student_id,
        listing_unit_id,
        message,
        contact_sharing_consent,
        student_name_snapshot,
        student_phone_snapshot
    )
    VALUES (
        v_uid,
        p_listing_unit_id,
        NULLIF(TRIM(p_message), ''),
        p_contact_sharing_consent,
        COALESCE(NULLIF(TRIM(v_name), ''), 'Student'),
        CASE
            WHEN p_contact_sharing_consent THEN v_phone
            ELSE NULL
        END
    )
    RETURNING id INTO v_inquiry_id;

    RETURN v_inquiry_id;
END;
$$;