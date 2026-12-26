import { NextResponse, type NextRequest } from "next/server";
import { getProfile, homeOf } from "@/lib/session";

/** After signing in, everyone lands on the first page of their role. */
export async function GET(request: NextRequest) {
  const profile = await getProfile();
  return NextResponse.redirect(new URL(profile ? homeOf[profile.role] : "/login", request.url));
}
