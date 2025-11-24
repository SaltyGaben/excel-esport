const isProtectedRoute = createRouteMatcher(["/", "/admin", "/standings", "/teams", "/races"]);
const nonProtectedRoute = createRouteMatcher(["/login"]);

export default defineNuxtRouteMiddleware((to) => {
	const { userId } = useAuth();

	// If the user is not signed in, they aren't allowed to access
	// the protected route and are redirected to the sign-in page
	if (!userId.value && !nonProtectedRoute(to)) {
		return navigateTo("/login");
	}

	// If the user is signed in, they shouldn't be allowed to
	// access the sign-in page and are redirected to the dashboard
	if (userId.value && to.path === "/login") {
		return navigateTo("/");
	}
});
