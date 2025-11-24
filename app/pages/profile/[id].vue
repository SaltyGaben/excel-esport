<script setup lang="ts">
import { api } from '~~/convex/_generated/api';
import type { Id } from '~~/convex/_generated/dataModel';

const route = useRoute()

const { data: user, isPending: userPending } = await useConvexQuery(api.users.getUser, { id: route.params.id as Id<'users'> })

</script>

<template>
    <div class="container mx-auto p-4">
        <div v-if="userPending">Loading...</div>
        <div v-else-if="!user">User not found</div>
        <div v-else class="flex flex-col items-center gap-4">
            <img v-if="user.avatarUrl" :src="user.avatarUrl" :alt="user.username" class="w-24 h-24 rounded-full">
            <h1 class="text-2xl font-bold">{{ user.username }}</h1>
            <div v-if="user.lastLoginAt" class="text-sm text-gray-500">
                Last login: {{ user.lastLoginAt }}
            </div>
        </div>
    </div>
</template>