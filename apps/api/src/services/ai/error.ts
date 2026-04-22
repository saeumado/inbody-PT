export class AiProviderError extends Error {
  status: number;
  code?: string;
  provider: "moonshot";
  retryable: boolean;

  constructor(message: string, options?: { status?: number; code?: string; retryable?: boolean }) {
    super(message);
    this.name = "AiProviderError";
    this.status = options?.status ?? 502;
    this.code = options?.code;
    this.provider = "moonshot";
    this.retryable = options?.retryable ?? false;
  }
}

export function toAiProviderError(error: unknown, fallbackMessage: string) {
  if (error instanceof AiProviderError) {
    return error;
  }

  if (error && typeof error === "object") {
    const maybeError = error as { status?: number; code?: string; message?: string; type?: string };
    const status = maybeError.status ?? 502;
    const message = maybeError.message ?? fallbackMessage;
    return new AiProviderError(message, {
      status,
      code: maybeError.code ?? maybeError.type,
      retryable: status >= 500 || status === 429
    });
  }

  return new AiProviderError(fallbackMessage);
}
