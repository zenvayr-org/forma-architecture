import "server-only";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
export function ok<T>(data: T, message = "Operation completed", status = 200) {
  return NextResponse.json({ success: true, data, message }, { status });
}
export class ApiError extends Error {
  constructor(public code: string, message: string, public status = 400, public fields?: Record<string, string[]>) {
    super(message);
  }
}
export function fail(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json(
      { success: false, error: { code: error.code, message: error.message, fields: error.fields ?? {} } },
      { status: error.status },
    );
  }
  if (error instanceof ZodError) {
    const fields: Record<string, string[]> = {};
    for (const issue of error.issues) {
      const key = issue.path.join(".") || "_";
      (fields[key] ??= []).push(issue.message);
    }
    return NextResponse.json(
      { success: false, error: { code: "VALIDATION_ERROR", message: "Invalid input", fields } },
      { status: 422 },
    );
  }
  console.error("[api] unhandled error", error instanceof Error ? error.message : "unknown");
  return NextResponse.json(
    { success: false, error: { code: "INTERNAL_ERROR", message: "Something went wrong. Please try again.", fields: {} } },
    { status: 500 },
  );
}
export function pagination(searchParams: URLSearchParams) {
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") ?? "20", 10) || 20));
  return { page, limit, skip: (page - 1) * limit };
}
