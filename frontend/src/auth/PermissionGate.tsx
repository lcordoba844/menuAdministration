import type { ReactElement } from 'react';
import { Link, Outlet } from 'react-router';

import { useAuth } from '@/auth/auth-context';
import type { Permission } from '@/auth/permissions';

export function PermissionGate({
  permission,
}: {
  permission: Permission;
}): ReactElement {
  const { hasPermission } = useAuth();
  if (!hasPermission(permission))
    return (
      <section className="space-y-4" role="alert">
        <h1 className="text-2xl font-bold">Access denied</h1>
        <p>You do not have permission to access this page.</p>
        <Link to="/" className="btn btn-outline">
          Back to home
        </Link>
      </section>
    );
  return <Outlet />;
}
