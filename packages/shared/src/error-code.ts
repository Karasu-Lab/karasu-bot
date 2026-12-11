import { z } from "zod";

export enum ErrorSeverity {
  WARNING = 0x1000,
  ERROR = 0x2000,
  FATAL = 0x3000,
}

export enum ErrorType {
  CLIENT = 0x0100,
  SERVER = 0x0200,
}

export enum BaseError {
  NOT_FOUND = 0x0001,
  VALIDATION = 0x0002,
  PARSE = 0x0003,
  INTERNAL_SERVER_ERROR = 0x0004,
  UNKNOWN = 0x0005,
}

const definitions = {
  [BaseError.NOT_FOUND]: {
    severity: ErrorSeverity.WARNING,
    type: ErrorType.CLIENT,
  },
  [BaseError.VALIDATION]: {
    severity: ErrorSeverity.WARNING,
    type: ErrorType.CLIENT,
  },
  [BaseError.PARSE]: {
    severity: ErrorSeverity.WARNING,
    type: ErrorType.CLIENT,
  },
  [BaseError.INTERNAL_SERVER_ERROR]: {
    severity: ErrorSeverity.FATAL,
    type: ErrorType.SERVER,
  },
  [BaseError.UNKNOWN]: {
    severity: ErrorSeverity.ERROR,
    type: ErrorType.SERVER,
  },
} satisfies Record<BaseError, { severity: ErrorSeverity; type: ErrorType }>;

export const errorCodeSchema = z
  .string()
  .transform(
    (name) => BaseError[name as keyof typeof BaseError] ?? BaseError.UNKNOWN,
  )
  .transform((base) => {
    const { severity, type } = definitions[base];
    return `0x${(severity ^ type ^ base).toString(16).padStart(4, "0")}`;
  });
