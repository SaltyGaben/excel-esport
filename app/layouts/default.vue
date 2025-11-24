<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui';
import { UserButton } from '@clerk/vue'
import { useConvexUser } from '~/composables/useConvexUser'

const router = useRouter()
const { hasRole, getUserName, currentUser } = useConvexUser()

const isAdmin = computed(() => hasRole('admin'))
const username = computed(() => getUserName())
const currentUserId = computed(() => currentUser.value?._id)

const baseItems: NavigationMenuItem[] = [
    {
        label: 'Dashboard',
        icon: 'i-lucide-house',
        to: '/',
    },
    {
        label: 'Teams',
        icon: 'i-lucide-users',
        to: '/teams'
    },
    {
        label: 'Seasons',
        icon: 'i-lucide-calendar-days',
        to: '/seasons'
    },
    {
        label: 'Races',
        icon: 'i-lucide-flag',
        to: '/races'
    },
    {
        label: 'Standings',
        icon: 'i-lucide-list',
        to: '/standings'
    }
]

const menuItems = computed(() => {
    const items = [...baseItems]
    if (isAdmin.value) {
        items.push({
            label: 'Admin',
            icon: 'i-lucide-shield-user',
            children: [
                {
                    label: 'Manage Users',
                    to: '/admin/users'
                },
                {
                    label: 'Manage Seasons',
                    to: '/admin/seasons'
                },
                {
                    label: 'Manage Teams',
                    to: '/admin/teams'
                },
                {
                    label: 'Manage Race Events',
                    to: '/admin/events'
                },
                {
                    label: 'Manage Race Results',
                    to: '/admin/results'
                },
                {
                    label: 'Manage Tracks',
                    to: '/admin/tracks'
                }
            ]
        })
    }
    return items
})
</script>

<template>
    <UDashboardGroup>
        <UDashboardSidebar collapsible resizable
            :ui="{ footer: 'border-t border-default flex-row gap-4', header: 'justify-between' }" :default-size="20"
            :min-size="16" :max-size="20">
            <template #header="{ collapsed }" class="flex justify-between">
                <span v-if="!collapsed" class="flex flex-row gap-2 text-xl font-bold">
                    <img src="/excel-logo.png" alt="Excel" class="h-8 hover:cursor-pointer" />
                    Dashboard
                </span>
                <UDashboardSidebarCollapse />
            </template>

            <template #default="{ collapsed }">
                <UNavigationMenu :collapsed="collapsed" :items="menuItems" orientation="vertical" />
            </template>

            <template #footer="{ collapsed }" class="flex flex-row gap-2">
                <SignedIn>
                    <UserButton>
                        <UserButton.MenuItems>
                            <UserButton.Action label="Profile" @click="router.push(`/profile/${currentUserId}`)">
                                <template #labelIcon>
                                    <UIcon name="i-lucide-user" :size="16" />
                                </template>
                            </UserButton.Action>
                            <UserButton.Action v-if="isAdmin" label="Admin" @click="router.push('/admin')">
                                <template #labelIcon>
                                    <UIcon name="i-lucide-shield-user" :size="16" />
                                </template>
                            </UserButton.Action>
                        </UserButton.MenuItems>
                    </UserButton>
                </SignedIn>
                <p class="text-lg" v-if="!collapsed">{{ username }}</p>
            </template>
        </UDashboardSidebar>
        <UDashboardPanel class="p-6">
            <slot />
        </UDashboardPanel>
    </UDashboardGroup>
</template>