import { Elysia } from "elysia";
import { acceptLanguageSchema, i18n } from "@/api/i18n";
import { toEnvelope } from "@/shared/envelope";
import { errorCodeSchema } from "@/shared/error-code";

/**
 * Error pipeline runs first and turns any error into a raw body with a status.
 * Global pipeline then wraps every response, including those errors.
 */
export const pipeline = new Elysia({ name: "pipeline" })
  .onError({ as: "global" }, ({ code, error, request, set }) => {
    if (code === "NOT_FOUND") set.status = 404;
    else if (code === "VALIDATION") set.status = 422;
    else if (code === "PARSE") set.status = 400;
    else if (typeof set.status !== "number" || set.status < 400)
      set.status = 500;

    console.error(error);

    const errorCode = errorCodeSchema.parse(String(code));

    return {
      code: errorCode,
      message: i18n.t(errorCode, {
        lng: acceptLanguageSchema.parse(
          request.headers.get("accept-language") ?? "",
        ),
      }),
    };
  })
  .mapResponse({ as: "global" }, ({ response, set }) => {
    if (response instanceof Response) return response;

    const status = typeof set.status === "number" ? set.status : 200;
    const headers = new Headers(set.headers as Record<string, string>);
    headers.set("content-type", "application/json; charset=utf-8");

    return new Response(JSON.stringify(toEnvelope(response, status >= 400)), {
      status,
      headers,
    });
  });
