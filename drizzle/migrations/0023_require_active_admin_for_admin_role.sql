CREATE OR REPLACE FUNCTION private.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = _user_id
      AND ur.role = _role
      AND (
        _role <> 'admin'::public.app_role
        OR EXISTS (
          SELECT 1
          FROM public.administradores a
          WHERE a.user_id = _user_id
            AND a.ativo = true
        )
      )
  );
$$;

COMMENT ON FUNCTION private.has_role(uuid, public.app_role) IS 'Admin role is valid only while the same user is active in public.administradores; deactivation revokes every role-only admin branch immediately.';