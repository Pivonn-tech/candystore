/**
 * API request validation and security middleware
 */

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validate that request has correct content type
 */
export function validateContentType(
  request: Request,
  expected: string = "application/json",
): ValidationResult {
  const contentType = request.headers.get("content-type");

  if (!contentType?.includes(expected)) {
    return {
      valid: false,
      error: `Invalid Content-Type. Expected ${expected}`,
    };
  }

  return { valid: true };
}

/**
 * Validate request origin (basic CSRF protection)
 */
export function validateOrigin(request: Request): ValidationResult {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");

  // In development, allow localhost requests
  if (process.env.NODE_ENV === "development") {
    return { valid: true };
  }

  // Validate origin matches host
  if (origin && host && !origin.includes(host)) {
    return {
      valid: false,
      error: "Invalid origin",
    };
  }

  return { valid: true };
}

/**
 * Validate request method
 */
export function validateMethod(
  request: Request,
  allowed: string[],
): ValidationResult {
  if (!allowed.includes(request.method)) {
    return {
      valid: false,
      error: `Method ${request.method} not allowed`,
    };
  }

  return { valid: true };
}

/**
 * Safe JSON parsing with error handling
 */
export async function safeJsonParse(request: Request) {
  try {
    return await request.json();
  } catch (error) {
    throw new Error("Invalid JSON in request body");
  }
}

/**
 * Create standardized API error response
 */
export function apiError(
  message: string,
  status: number = 400,
  details?: Record<string, unknown>,
) {
  return Response.json(
    {
      error: message,
      ...(process.env.NODE_ENV === "development" && details && { details }),
    },
    { status },
  );
}

/**
 * Create standardized API success response
 */
export function apiSuccess(data: unknown, status: number = 200) {
  return Response.json(data, { status });
}
