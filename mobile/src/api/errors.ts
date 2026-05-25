import { API_BASE } from "./client";

export function formatError(err: any, fallback = "Something went wrong"): string {
  const detail = err?.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    // FastAPI validation errors: [{loc, msg, type, ...}]
    return detail
      .map((d: any) => {
        const field = Array.isArray(d?.loc) ? d.loc[d.loc.length - 1] : "input";
        return `${field}: ${d?.msg ?? "invalid"}`;
      })
      .join("\n");
  }
  if (err?.message === "Network Error") {
    return `Cannot reach backend at ${API_BASE}.\nIs uvicorn running with --host 0.0.0.0 and is the phone on the same Wi-Fi?`;
  }
  if (err?.message) return err.message;
  return fallback;
}
