import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { customerSessionCookie } from "../../../../lib/customer-session";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  cookieStore.delete(customerSessionCookie);
  return NextResponse.redirect(new URL("/", request.url));
}
