import {
  Building2,
  ClipboardList,
  House,
  LogOut,
  Network,
  Salad,
  UserRound,
  UtensilsCrossed,
} from 'lucide-react';
import type { ReactElement } from 'react';
import { Navigate, NavLink, Outlet, Route, Routes } from 'react-router';

import { useAuth } from '@/auth/auth-context';
import { LoginPage } from '@/auth/LoginPage';
import { PermissionGate } from '@/auth/PermissionGate';
import { Permission } from '@/auth/permissions';
import { DepartmentsPage } from '@/features/departments/DepartmentsPage';
import { DietaryRestrictionsPage } from '@/features/dietary-restrictions/DietaryRestrictionsPage';
import { DinerPage } from '@/features/diners/DinerPage';
import { MenuEditorPage } from '@/features/menus/MenuEditorPage';
import { MenusPage } from '@/features/menus/MenusPage';
import { OfficesPage } from '@/features/offices/OfficesPage';
import { SetupGate } from '@/features/setup/SetupGate';
import { SetupPage } from '@/features/setup/SetupPage';

function Placeholder({
  title,
  description,
}: {
  title: string;
  description: string;
}): ReactElement {
  return (
    <>
      <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
      <p className="mt-4 text-base-content/70">{description}</p>
    </>
  );
}

function AuthenticatedLayout(): ReactElement {
  const { status, logout, hasPermission } = useAuth();

  if (status === 'unauthenticated') {
    return <Navigate to="/login" replace />;
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 sm:py-24">
      <Outlet />
      <nav
        aria-label="Main navigation"
        className="mt-8 flex flex-wrap justify-center gap-3"
      >
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `btn ${isActive ? 'btn-primary' : 'btn-outline'}`
          }
        >
          <House size={18} aria-hidden="true" />
          Home
        </NavLink>
        {hasPermission(Permission.ViewMenus) && (
          <NavLink
            to="/menus"
            className={({ isActive }) =>
              `btn ${isActive ? 'btn-primary' : 'btn-outline'}`
            }
          >
            <UtensilsCrossed size={18} aria-hidden="true" />
            Menus
          </NavLink>
        )}
        <NavLink
          to="/orders"
          className={({ isActive }) =>
            `btn ${isActive ? 'btn-primary' : 'btn-outline'}`
          }
        >
          <ClipboardList size={18} aria-hidden="true" />
          Orders
        </NavLink>
        {hasPermission(Permission.ManageOffices) && (
          <NavLink
            to="/offices"
            className={({ isActive }) =>
              `btn ${isActive ? 'btn-primary' : 'btn-outline'}`
            }
          >
            <Building2 size={18} aria-hidden="true" />
            Offices
          </NavLink>
        )}
        {hasPermission(Permission.ManageDepartments) && (
          <NavLink
            to="/departments"
            className={({ isActive }) =>
              `btn ${isActive ? 'btn-primary' : 'btn-outline'}`
            }
          >
            <Network size={18} aria-hidden="true" />
            Departments
          </NavLink>
        )}
        {hasPermission(Permission.ManageDietaryRestrictions) && (
          <NavLink
            to="/dietary-restrictions"
            className={({ isActive }) =>
              `btn ${isActive ? 'btn-primary' : 'btn-outline'}`
            }
          >
            <Salad size={18} aria-hidden="true" />
            Dietary restrictions
          </NavLink>
        )}
        {hasPermission(Permission.ViewOwnDinerProfile) && (
          <NavLink
            to="/diners/me"
            className={({ isActive }) =>
              `btn ${isActive ? 'btn-primary' : 'btn-outline'}`
            }
          >
            <UserRound size={18} aria-hidden="true" />
            My diner profile
          </NavLink>
        )}
        <button type="button" onClick={logout} className="btn btn-ghost">
          <LogOut size={18} aria-hidden="true" />
          Sign out
        </button>
      </nav>
    </main>
  );
}

function App(): ReactElement {
  return (
    <Routes>
      <Route element={<SetupGate />}>
        <Route path="/setup" element={<SetupPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route element={<AuthenticatedLayout />}>
          <Route
            element={<PermissionGate permission={Permission.ManageOffices} />}
          >
            <Route path="/offices" element={<OfficesPage />} />
          </Route>
          <Route
            element={
              <PermissionGate permission={Permission.ManageDepartments} />
            }
          >
            <Route path="/departments" element={<DepartmentsPage />} />
          </Route>
          <Route
            element={
              <PermissionGate permission={Permission.ViewOwnDinerProfile} />
            }
          >
            <Route path="/diners/me" element={<DinerPage />} />
          </Route>
          <Route
            element={
              <PermissionGate
                permission={Permission.ManageDietaryRestrictions}
              />
            }
          >
            <Route
              path="/dietary-restrictions"
              element={<DietaryRestrictionsPage />}
            />
          </Route>
          <Route
            path="/"
            element={
              <Placeholder
                title="Welcome to Menu Administration"
                description="Your place to manage menus and meal orders."
              />
            }
          />
          <Route element={<PermissionGate permission={Permission.ViewMenus} />}>
            <Route path="/menus" element={<MenusPage />} />
            <Route path="/menus/:id/edit" element={<MenuEditorPage />} />
            <Route
              element={<PermissionGate permission={Permission.CreateMenus} />}
            >
              <Route path="/menus/new" element={<MenuEditorPage />} />
            </Route>
          </Route>
          <Route
            path="/orders"
            element={
              <Placeholder
                title="Orders"
                description="Meal orders are coming soon."
              />
            }
          />
          <Route
            path="*"
            element={
              <Placeholder
                title="Page not found"
                description="Use the links below to find your way back."
              />
            }
          />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
