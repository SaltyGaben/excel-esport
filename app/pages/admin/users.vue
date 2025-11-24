<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui';
import type { User } from '~/types/schemaTypes';
import { api } from '~~/convex/_generated/api';


const { data: allUsersData, isPending: isUsersPending } = await useConvexQuery(api.users.getAllUsers)
const { mutate: addRole } = await useConvexMutation(api.users.addRole)
const { mutate: removeRole } = await useConvexMutation(api.users.removeRole)

const toast = useToast()

const handleAdmin = (user: User) => {
    if (user.roles?.includes('admin')) {
        removeRole({ id: user._id, role: 'admin' })

        toast.add({
            title: 'Success!',
            description: `Successfully removed the role 'Admin' from user: ${user.username}`,
            icon: 'i-lucide-check-circle',
            color: 'success'
        })

    }
    else {
        addRole({ id: user._id, role: 'admin' })

        toast.add({
            title: 'Success!',
            description: `Successfully added the role 'Admin' from user: ${user.username}`,
            icon: 'i-lucide-check-circle',
            color: 'success'
        })
    }
}

const menuItems = (user: User) => [
    {
        label: 'Profile',
        icon: 'i-lucide-user',
        slot: 'profile' as const
    },

    user.roles?.includes('admin') ?
        {
            label: 'Remove Admin',
            icon: 'i-lucide-shield-off',
            slot: 'admin' as const,
            onSelect(e: Event) {
                handleAdmin(user)
            }
        } :
        {
            label: 'Make Admin',
            icon: 'i-lucide-shield',
            slot: 'admin' as const,
            onSelect(e: Event) {
                handleAdmin(user)
            }
        },
    {
        label: 'Settings',
        icon: 'i-lucide-cog'
    }
] satisfies DropdownMenuItem[]

const log = () => {
    console.log("test")
}
</script>

<template>
    <div>
        <h1 class="text-4xl font-medium">Active Drivers</h1>
        <div class="grid grid-cols-3 mt-4">
            <UCard v-for="user in allUsersData" class="relative">
                <div class="flex justify-between mb-4">
                    <div class="flex gap-4 items-center">
                        <img :src="user.avatarUrl" alt="profile" class="h-10 rounded-full">
                        <h1 class="text-2xl">{{ user.username }}</h1>
                    </div>
                    <UDropdownMenu :items="menuItems(user)" class="absolute top-4 right-4">
                        <UButton variant="ghost" class="hover:cursor-pointer">
                            <UIcon name="i-lucide-ellipsis" class="text-white" />
                        </UButton>
                    </UDropdownMenu>
                </div>
                <div>
                    <p>Is user active: {{ user.isActive ? 'Yes' : 'No' }}</p>
                    <p>Last logged in: {{ user.lastLoginAt }}</p>
                </div>
            </UCard>
        </div>
    </div>

</template>