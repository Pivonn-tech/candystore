/**
 * Environment variable validation and access
 * Validates that all required environment variables are present at startup
 */

const requiredEnvVars = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
];

const optionalEnvVars = ["SUPABASE_SERVICE_ROLE_KEY"];

/**
 * Validates that all required environment variables are set
 * Throws an error if any are missing
 */
export function validateEnvironment() {
  const missing = requiredEnvVars.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`,
    );
  }
}

/**
 * Get validated environment variable with fallback
 */
export function getEnv(
  key: string,
  fallback?: string,
): string | undefined {
  return process.env[key] ?? fallback;
}

/**
 * Check if environment is production
 */
export const isProduction = process.env.NODE_ENV === "production";

/**
 * Check if Supabase is configured
 */
export const isSupabaseConfigured = () =>
  !!getEnv("NEXT_PUBLIC_SUPABASE_URL") &&
  !!getEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");
