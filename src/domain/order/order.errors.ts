/**
 * Base class for all domain-specific errors.
 * Helps distinguish business failures from infra failures.
 */
export class DomainError extends Error {
  readonly code: string | null = null;

  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

/**
 * Thrown when routing fails (no valid provider, bad quotes, etc.)
 */
export class RoutingError extends DomainError {
  readonly code = "ROUTING_ERROR";

  constructor(message: string) {
    super(message);
  }
}

/**
 * Thrown when execution fails after routing succeeded.
 */
export class ExecutionError extends DomainError {
  readonly code = "EXECUTION_ERROR";

  constructor(message: string) {
    super(message);
  }
}
