import { UserRole } from '@/models/user.model';

export enum Permission {
  CreateUsers = 'CREATE_USERS',
  EnableDisableUsers = 'ENABLE_DISABLE_USERS',
  AssignUserRoles = 'ASSIGN_USER_ROLES',
  ResetOtherUserPasswords = 'RESET_OTHER_USER_PASSWORDS',
  ChangeOtherUserDisplayNames = 'CHANGE_OTHER_USER_DISPLAY_NAMES',
  ChangeOwnPassword = 'CHANGE_OWN_PASSWORD',
  ChangeOwnDisplayName = 'CHANGE_OWN_DISPLAY_NAME',
  ViewOwnDinerProfile = 'VIEW_OWN_DINER_PROFILE',
  EditOwnDinerProfile = 'EDIT_OWN_DINER_PROFILE',
  DeleteOwnDinerProfile = 'DELETE_OWN_DINER_PROFILE',
  ManageOffices = 'MANAGE_OFFICES',
  ManageDepartments = 'MANAGE_DEPARTMENTS',
  ManageDietaryRestrictions = 'MANAGE_DIETARY_RESTRICTIONS',
  ViewMenus = 'VIEW_MENUS',
  CreateMenus = 'CREATE_MENUS',
  EditOwnMenus = 'EDIT_OWN_MENUS',
  DeleteOwnMenus = 'DELETE_OWN_MENUS',
  EditAnyMenu = 'EDIT_ANY_MENU',
  DeleteAnyMenu = 'DELETE_ANY_MENU',
  PlaceOwnOrders = 'PLACE_OWN_ORDERS',
  UpdateOwnOrders = 'UPDATE_OWN_ORDERS',
  CancelOwnOrders = 'CANCEL_OWN_ORDERS',
  ViewOwnOrders = 'VIEW_OWN_ORDERS',
  ViewOwnMenuOrders = 'VIEW_OWN_MENU_ORDERS',
  ViewAllOrders = 'VIEW_ALL_ORDERS',
  ManageDelegatedUserOrders = 'MANAGE_DELEGATED_USER_ORDERS',
  ManageGuestOrders = 'MANAGE_GUEST_ORDERS',
  ManageDeliveries = 'MANAGE_DELIVERIES',
  ViewOwnNotifications = 'VIEW_OWN_NOTIFICATIONS',
  MarkOwnNotificationsRead = 'MARK_OWN_NOTIFICATIONS_READ',
}

const dinerPermissions: readonly Permission[] = [
  Permission.ChangeOwnPassword,
  Permission.ChangeOwnDisplayName,
  Permission.ViewOwnDinerProfile,
  Permission.EditOwnDinerProfile,
  Permission.DeleteOwnDinerProfile,
  Permission.ViewMenus,
  Permission.PlaceOwnOrders,
  Permission.UpdateOwnOrders,
  Permission.CancelOwnOrders,
  Permission.ViewOwnOrders,
  Permission.ViewOwnNotifications,
  Permission.MarkOwnNotificationsRead,
];

export const rolePermissions: Readonly<
  Record<UserRole, readonly Permission[]>
> = {
  [UserRole.user]: dinerPermissions,
  [UserRole.menuManager]: [
    ...dinerPermissions,
    Permission.CreateMenus,
    Permission.EditOwnMenus,
    Permission.DeleteOwnMenus,
    Permission.ViewOwnMenuOrders,
    Permission.ManageGuestOrders,
    Permission.ManageDeliveries,
  ],
  [UserRole.admin]: Object.values(Permission),
};

export function getPermissions(role: UserRole): Permission[] {
  return [...(rolePermissions[role] ?? [])];
}

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return rolePermissions[role]?.includes(permission) ?? false;
}
