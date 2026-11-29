-- IQ School : limiter les colonnes modifiables du profil
REVOKE UPDATE ON TABLE public.schools FROM authenticated;

GRANT UPDATE (
  name,
  city,
  country,
  address,
  phone,
  email,
  website,
  description,
  logo_url,
  cover_url
) ON TABLE public.schools TO authenticated;
