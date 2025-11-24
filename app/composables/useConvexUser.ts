import { api } from "~~/convex/_generated/api";

export const useConvexUser = () => {
	const { data: currentUser } = useConvexQuery(api.users.current);

	const hasRole = (role: string) => {
		return currentUser.value?.roles?.includes(role) ?? false;
	};

	const getUserName = () => {
		return currentUser.value?.username ?? "Unknown User";
	}

	return { hasRole, getUserName, currentUser };
};
