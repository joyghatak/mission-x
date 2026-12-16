-- Mission X: Remove unnecessary anonymous access
-- to internal listing inventory and timestamp columns.

REVOKE SELECT (
    created_at,
    occupied_inventory,
    updated_at
)
ON TABLE public.listing_units
FROM anon;