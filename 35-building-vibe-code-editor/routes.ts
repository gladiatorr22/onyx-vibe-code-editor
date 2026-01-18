/**
 * An Array of routes that are accessible to the public
 * These routes do not require authentication
 * @type {string[]}
 */

export const publicRoutes: string[] = [
    "/",
    "/playgrounds",
];

/**
 * An Array of routes that are protected
 * These routes require authentication
 * @type {string[]}
 */

export const protectedRoutes: string[] = [
    "/dashboard",
    "/playground",
];

/**
 * Auth routes - these show the sign-in page
 * If user is already logged in, they will be redirected
 * @type {string[]}
 */

export const authRoutes: string[] = [
    "/auth/sign-in",
];

/**
 * API auth prefix - routes that start with this don't need auth
 * @type {string}
 */

export const apiAuthPrefix: string = "/api/auth";

export const DEFAULT_LOGIN_REDIRECT = "/dashboard";
