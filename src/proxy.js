import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

const authRequiredRoutes = ["/home", "/expenses", "/chores", "/calendar", "/group", "/settings", "/profile"];
const guestOnlyRoutes = ["/login"];

function isAuthRequired(pathname) {
  return authRequiredRoutes.some(
    (route) => pathname === route || pathname.startsWith(route + "/")
  );
}

function isGuestOnly(pathname) {
  return guestOnlyRoutes.some(
    (route) => pathname === route || pathname.startsWith(route + "/")
  );
}

export async function proxy(request) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, {
              ...options,
              maxAge: 60 * 60 * 24 * 30,
            })
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  if (user && (pathname === "/" || isGuestOnly(pathname))) {
    const url = request.nextUrl.clone();
    const invite = request.nextUrl.searchParams.get("invite");
    url.pathname = invite ? "/group" : "/home";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (!user && isAuthRequired(pathname)) {
    const url = request.nextUrl.clone();
    const invite = request.nextUrl.searchParams.get("invite");
    url.pathname = "/login";
    url.search = "";
    if (invite) url.searchParams.set("invite", invite);
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
