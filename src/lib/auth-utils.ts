import { IUserRole } from "../types/user";


export type RouteConfig = {
  exact: string[];
  patterns: RegExp[];
};

export type RouteOwner = IUserRole | "COMMON" | null;

/**
 * 1. Public Auth Routes (লগইন করা ইউজার এই রাউটগুলোতে গেলে ড্যাশবোর্ডে রিডাইরেক্ট হবে)
 */
export const authRoutes: string[] = [
  "/signin",
  "/signup",
  "/forgot-password",
  "/reset-password",
];

/**
 * 2. Common Protected Routes (যেকোনো লগইন করা ইউজার এক্সেস করতে পারবে)
 */
export const commonProtectedRoutes: RouteConfig = {
  exact: [
    "/my-profile",
    "/settings",
    "/change-password",
  ],
  patterns: [],
};

/**
 * 3. Role-Specific Protected Routes
 */
export const superAdminProtectedRoutes: RouteConfig = {
  exact: [
    "/admin/dashboard/admins",
    "/admin/dashboard/settings",
  ],
  patterns: [],
};

export const adminProtectedRoutes: RouteConfig = {
  exact: [],
  patterns: [/^\/admin(\/.*)?$/],
};

export const userProtectedRoutes: RouteConfig = {
  exact: [],
  patterns: [/^\/user(\/.*)?$/],
};

/**
 * Helper: Check if current path is an auth page
 */
export const isAuthRoute = (pathname: string): boolean => {
  return authRoutes.includes(pathname);
};

/**
 * Helper: Match pathname against exact paths or regex patterns
 */
const isRouteMatches = (pathname: string, routes: RouteConfig): boolean => {
  if (routes.exact.includes(pathname)) {
    return true;
  }
  return routes.patterns.some((pattern) => pattern.test(pathname));
};

/**
 * Determine who owns a specific route
 * (লক্ষ্য করুন: বেশি স্পেসিফিক রোল যেমন SUPER_ADMIN আগে চেক করা হচ্ছে)
 */
export const getRouteOwner = (pathname: string): RouteOwner => {
  if (isRouteMatches(pathname, superAdminProtectedRoutes)) {
    return IUserRole.SUPER_ADMIN;
  }
  if (isRouteMatches(pathname, adminProtectedRoutes)) {
    return IUserRole.ADMIN;
  }
  if (isRouteMatches(pathname, userProtectedRoutes)) {
    return IUserRole.USER;
  }
  if (isRouteMatches(pathname, commonProtectedRoutes)) {
    return "COMMON";
  }

  return null; // Public route
};

/**
 * Get default landing dashboard based on user role
 */
export const getDefaultDashboard = (role: IUserRole): string => {
  switch (role) {
    case IUserRole.SUPER_ADMIN:
    case IUserRole.ADMIN:
      return "/admin/dashboard";

    case IUserRole.USER:
      return "/user/dashboard";

    default:
      return "/signin";
  }
};

/**
 * Check if a user role has permission to access the route owner
 */
export const canAccessRoute = (
  role: IUserRole,
  routeOwner: RouteOwner
): boolean => {
  // Public routes are accessible to everyone
  if (routeOwner === null) {
    return true;
  }

  switch (routeOwner) {
    case "COMMON":
      return true;

    case IUserRole.SUPER_ADMIN:
      return role === IUserRole.SUPER_ADMIN;

    case IUserRole.ADMIN:
      return role === IUserRole.ADMIN || role === IUserRole.SUPER_ADMIN;

    case IUserRole.USER:
      return role === IUserRole.USER;

    default:
      return false;
  }
};