import { Role } from "@prisma/client";

export const PERMISSIONS = {
  "sales:contract:read": [
    Role.MASTER,
    Role.ADMIN,
    Role.SALES,
    Role.SALES_SUPPORT,
  ],
  "sales:contract:write": [Role.MASTER, Role.ADMIN, Role.SALES],
  "sales:contract:delete": [Role.MASTER],
  "sales:settlement:read": [
    Role.MASTER,
    Role.ADMIN,
    Role.SALES,
    Role.ACCOUNTING,
  ],
  "sales:settlement:write": [
    Role.MASTER,
    Role.ADMIN,
    Role.SALES,
    Role.ACCOUNTING,
  ],
  "sales:settlement:delete": [Role.MASTER],

  "production:work_order:read": [
    Role.MASTER,
    Role.ADMIN,
    Role.PRODUCTION,
    Role.DESIGN,
  ],
  "production:work_order:write": [Role.MASTER, Role.ADMIN, Role.PRODUCTION],
  "production:work_order:delete": [Role.MASTER],
  "production:schedule:read": [
    Role.MASTER,
    Role.ADMIN,
    Role.PRODUCTION,
    Role.CONSTRUCTION,
  ],
  "production:schedule:write": [Role.MASTER, Role.ADMIN, Role.PRODUCTION],
  "production:schedule:delete": [Role.MASTER],
  "production:record:read": [Role.MASTER, Role.ADMIN, Role.PRODUCTION],
  "production:record:write": [Role.MASTER, Role.ADMIN, Role.PRODUCTION],
  "production:record:delete": [Role.MASTER],

  "design:bom:read": [
    Role.MASTER,
    Role.ADMIN,
    Role.DESIGN,
    Role.PRODUCTION,
    Role.PURCHASING,
  ],
  "design:bom:write": [Role.MASTER, Role.ADMIN, Role.DESIGN],
  "design:bom:delete": [Role.MASTER],
  "design:drawing:read": [
    Role.MASTER,
    Role.ADMIN,
    Role.DESIGN,
    Role.PRODUCTION,
    Role.CONSTRUCTION,
  ],
  "design:drawing:write": [Role.MASTER, Role.ADMIN, Role.DESIGN],
  "design:drawing:delete": [Role.MASTER],
  "design:product_type:read": [
    Role.MASTER,
    Role.ADMIN,
    Role.DESIGN,
    Role.PRODUCTION,
  ],
  "design:product_type:write": [Role.MASTER, Role.ADMIN, Role.DESIGN],
  "design:product_type:delete": [Role.MASTER],

  "purchasing:po:read": [
    Role.MASTER,
    Role.ADMIN,
    Role.PURCHASING,
    Role.ACCOUNTING,
  ],
  "purchasing:po:write": [Role.MASTER, Role.ADMIN, Role.PURCHASING],
  "purchasing:po:delete": [Role.MASTER],
  "purchasing:material:read": [
    Role.MASTER,
    Role.ADMIN,
    Role.PURCHASING,
    Role.PRODUCTION,
  ],
  "purchasing:material:write": [Role.MASTER, Role.ADMIN, Role.PURCHASING],
  "purchasing:material:delete": [Role.MASTER],
  "purchasing:inventory:read": [
    Role.MASTER,
    Role.ADMIN,
    Role.PURCHASING,
    Role.PRODUCTION,
  ],
  "purchasing:inventory:write": [Role.MASTER, Role.ADMIN, Role.PURCHASING],
  "purchasing:inventory:delete": [Role.MASTER],

  "accounting:settlement:read": [Role.MASTER, Role.ADMIN, Role.ACCOUNTING],
  "accounting:settlement:write": [Role.MASTER, Role.ADMIN, Role.ACCOUNTING],
  "accounting:settlement:delete": [Role.MASTER],

  "construction:schedule:read": [
    Role.MASTER,
    Role.ADMIN,
    Role.CONSTRUCTION,
    Role.PRODUCTION,
  ],
  "construction:schedule:write": [Role.MASTER, Role.ADMIN, Role.CONSTRUCTION],
  "construction:schedule:delete": [Role.MASTER],

  "project:read": [
    Role.MASTER,
    Role.ADMIN,
    Role.SALES,
    Role.PRODUCTION,
    Role.DESIGN,
    Role.PURCHASING,
    Role.ACCOUNTING,
    Role.CONSTRUCTION,
  ],
  "project:write": [Role.MASTER, Role.ADMIN, Role.SALES],
  "project:delete": [Role.MASTER],

  "shipment:read": [
    Role.MASTER,
    Role.ADMIN,
    Role.PRODUCTION,
    Role.CONSTRUCTION,
  ],
  "shipment:write": [Role.MASTER, Role.ADMIN, Role.PRODUCTION],
  "shipment:delete": [Role.MASTER],

  "admin:users:read": [Role.MASTER, Role.ADMIN],
  "admin:users:write": [Role.MASTER, Role.ADMIN],
  "admin:users:delete": [Role.MASTER],
  "admin:roles:write": [Role.MASTER, Role.ADMIN],
} as const;

export type Permission = keyof typeof PERMISSIONS;

export function hasPermission(userRole: Role, permission: Permission): boolean {
  const allowedRoles = PERMISSIONS[permission];
  return allowedRoles.includes(userRole);
}

export function checkPermission(userRole: Role, permission: Permission): void {
  if (!hasPermission(userRole, permission)) {
    throw new Error(`Insufficient permissions. Required: ${permission}`);
  }
}
