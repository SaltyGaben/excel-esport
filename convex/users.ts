import { internalMutation, mutation, query, type QueryCtx } from "./_generated/server";
import { type WithoutSystemFields } from "convex/server";
import { type Doc } from "./_generated/dataModel";
import { type UserJSON } from "@clerk/backend";
import { v, type Validator } from "convex/values";
import { fromUnix } from "../app/lib/time";

export const current = query({
	args: {},
	handler: async (ctx) => {
		return await getCurrentUser(ctx);
	},
});

export const getAllUsers = query({
	args: {},
	handler: async (ctx) => {
		return await ctx.db.query("users").collect();
	},
});

export const addRole = mutation({
	args: {
		role: v.string(),
		id: v.id("users"),
	},
	handler: async (ctx, { id, role }) => {
		const user = await ctx.db.get(id);
		if (!user) throw new Error("User not found");

		const currentRoles = user.roles ?? [];

		if (!currentRoles.includes(role)) {
			await ctx.db.patch(id, { roles: [...currentRoles, role] })
		}

		return { success: true }
	}
})

export const removeRole = mutation({
	args: {
		role: v.string(),
		id: v.id("users"),
	},
	handler: async (ctx, { id, role }) => {
		const user = await ctx.db.get(id);
		if (!user) throw new Error("User not found");

		const currentRoles = user.roles ?? [];
		const updatedRoles = currentRoles.filter(r => r !== role);

		await ctx.db.patch(id, { roles: updatedRoles });

		return { success: true };
	},
});

export const getUser = query({
	args: {
		id: v.id('users')
	},
	handler: async (ctx, { id }) => {
		return await ctx.db.get(id)
	}
})

export const upsertFromClerk = internalMutation({
	args: { data: v.any() as Validator<UserJSON> }, // no runtime validation, trust Clerk
	async handler(ctx, { data }) {
		const userAttributes: WithoutSystemFields<Doc<"users">> = {
			username: data.external_accounts[0]?.username ?? "",
			discordId: data.external_accounts[0]?.id,
			externalId: data.id,
			email: data.external_accounts[0]?.email_address,
			avatarUrl: data.external_accounts[0]?.image_url ?? "",
			lastLoginAt: data.last_sign_in_at
				? fromUnix(data.last_sign_in_at, "local").toString()
				: undefined,
			isActive: true,
		};

		const user = await userByExternalId(ctx, data.id);
		if (user === null) {
			await ctx.db.insert("users", userAttributes);
		} else {
			await ctx.db.patch(user._id, userAttributes);
		}
	},
});

export const deleteFromClerk = internalMutation({
	args: { clerkUserId: v.string() },
	async handler(ctx, { clerkUserId }) {
		const user = await userByExternalId(ctx, clerkUserId);

		if (user !== null) {
			await ctx.db.delete(user._id);
		} else {
			console.warn(
				`Can't delete user, there is none for Clerk user ID: ${clerkUserId}`,
			);
		}
	},
});

export async function getCurrentUserOrThrow(ctx: QueryCtx) {
	const userRecord = await getCurrentUser(ctx);
	if (!userRecord) throw new Error("Can't get current user");
	return userRecord;
}

export async function getCurrentUser(ctx: QueryCtx) {
	const identity = await ctx.auth.getUserIdentity();
	if (identity === null) {
		return null;
	}
	return await userByExternalId(ctx, identity.subject);
}

async function userByExternalId(ctx: QueryCtx, externalId: string) {
	return await ctx.db
		.query("users")
		.withIndex("by_externalId", (q) => q.eq("externalId", externalId))
		.unique();
}
