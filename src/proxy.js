import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

// Define which roles can access which routes.
// If a route is not listed here, it is public (accessible by anyone).
const routeRoleMap = [
  { path: "/dashboard", roles: ["admin", "user"] },
  { path: "/admin", roles: ["admin"] },
  { path: "/profile", roles: ["admin", "user"] },
];

// Routes that require the user to be logged in (any role).
const authRequiredRoutes = ["/dashboard", "/admin", "/profile"];

// Routes that should redirect logged-in users away (e.g., login page).
const guestOnlyRoutes = ["/login", "/register"];

function getMatchingRoute(pathname) {
  return routeRoleMap.find(
    (route) => pathname === route.path || pathname.startsWith(route.path + "/")
  );
}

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

  // Redirect logged-in users away from guest-only routes and root
  if (user && (pathname === "/" || isGuestOnly(pathname))) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  // Redirect unauthenticated users away from protected routes
  if (!user && isAuthRequired(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Check role-based access
  if (user) {
    const matchedRoute = getMatchingRoute(pathname);
    if (matchedRoute) {
      const userRole = user.user_metadata?.role || "user";
      if (!matchedRoute.roles.includes(userRole)) {
        const url = request.nextUrl.clone();
        url.pathname = "/unauthorized";
        return NextResponse.redirect(url);
      }
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    // Run proxy on all routes except static files and Next.js internals
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
