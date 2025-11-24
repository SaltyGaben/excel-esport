<script setup lang="ts">
import * as v from 'valibot'
import { api } from '~~/convex/_generated/api';
import type { Id } from '~~/convex/_generated/dataModel';
import { CalendarDate, DateFormatter, getLocalTimeZone, today } from '@internationalized/date'
import type { FormSubmitEvent } from '@nuxt/ui'

const toast = useToast()

const df = new DateFormatter('sv-SE', {
    dateStyle: 'medium'
})
type seasonId = Id<'seasons'>

const createState = ref(false)
const openModal = ref(false)
const isEditingSeason = ref(false)
const activeSeasonExists = ref(false)
const { data: allSeasons, isPending } = useConvexQuery(api.seasons.getAllSeasons);
const { mutate: createSeason, isPending: isNewSeasonPending, error: saveSeasonError } = useConvexMutation(api.seasons.createSeason);
const { mutate: removeSeason, error: removeError } = useConvexMutation(api.seasons.deleteSeason);

const schema = v.object({
    name: v.string(),
    startDate: v.string(),
    endDate: v.optional(v.string()),
    isActive: v.optional(v.boolean())
})

type Schema = v.InferOutput<typeof schema>

const startDateValue = shallowRef(new CalendarDate(today(getLocalTimeZone()).year, today(getLocalTimeZone()).month, today(getLocalTimeZone()).day))
const endDateValue = shallowRef<CalendarDate | null>(null)

const state = reactive<Schema>({
    name: '',
    startDate: '',
    endDate: undefined,
    isActive: false
})

watchEffect(() => {
    state.startDate = startDateValue.value ? startDateValue.value.toString() : ''
    state.endDate = endDateValue.value ? endDateValue.value.toString() : undefined
    if (
        (isEditingSeason.value && allSeasons.value && allSeasons.value.length > 1) ||
        (!isEditingSeason.value && allSeasons.value && allSeasons.value.some(season => season.isActive))
    ) {
        activeSeasonExists.value = true
    } else {
        activeSeasonExists.value = false
    }
})

const saveSeason = async (event: FormSubmitEvent<Schema>) => {
    if (isEditingSeason.value) {
        saveEditSeason(event)
        return
    }
    await createSeason({ season: event.data })
    if (saveSeasonError.value) {
        toast.add({
            title: 'Error',
            description: 'An error ocurred and we could not a new create season',
            icon: 'i-lucide-alert-circle',
            color: 'error'
        })
    }
    else {
        toast.add({
            title: 'Season created',
            description: 'New season has been created successfully',
            icon: 'i-lucide-check-circle',
            color: 'success'
        })
        createState.value = false
    }
}

const startEditSeason = (seasonId: string) => {
    const seasonToEdit = allSeasons.value?.find(season => season._id === seasonId)
    if (seasonToEdit) {
        state.name = seasonToEdit.name
        state.startDate = seasonToEdit.startDate
        state.endDate = seasonToEdit.endDate ? seasonToEdit.endDate : undefined
        state.isActive = seasonToEdit.isActive
    }
    isEditingSeason.value = true
    createState.value = true
}

const saveEditSeason = (event: FormSubmitEvent<Schema>) => {
    // Call update season mutation
    if (saveSeasonError.value) {
        toast.add({
            title: 'Error',
            description: 'An error ocurred and we could not a new create season',
            icon: 'i-lucide-alert-circle',
            color: 'error'
        })
    }
    else {
        toast.add({
            title: 'Season created',
            description: 'New season has been created successfully',
            icon: 'i-lucide-check-circle',
            color: 'success'
        })
        createState.value = false
    }
}

const deleteSeason = (seasonId: seasonId) => {
    removeSeason({ id: seasonId })
    if (removeError.value) {
        toast.add({
            title: 'Error',
            description: 'An error ocurred and we could not delete the season',
            icon: 'i-lucide-alert-circle',
            color: 'error'
        })
    }
    else {
        toast.add({
            title: 'Season deleted',
            description: 'The season has been deleted successfully',
            icon: 'i-lucide-check-circle',
            color: 'success'
        })
        openModal.value = false
    }
}

const cancelEdit = () => {
    createState.value = false
    isEditingSeason.value = false
    state.name = ''
    state.startDate = ''
    state.endDate = undefined
    state.isActive = false
}
</script>

<template>
    <div>
        <div class="flex justify-between items-center h-10">
            <h1 class="text-4xl font-medium">Seasons</h1>
            <div v-if="!createState">
                <UButton @click="createState = true">Create Season</UButton>
            </div>
        </div>
        <div v-if="createState">
            <UForm :state="state" :schema="schema" @submit="saveSeason" class="flex flex-col gap-4">
                <UFormField label="Season Name" name="name" required>
                    <UInput v-model="state.name" placeholder="Season name" />
                </UFormField>
                <UTooltip :disabled="!activeSeasonExists" text="There can only be one active season at a time."
                    class="self-start">
                    <UFormField label="Is active season?" name="isActive" required>
                        <USwitch v-model="state.isActive" :disabled="activeSeasonExists" />
                    </UFormField>
                </UTooltip>
                <UFormField label="Start Date" name="startDate" required>
                    <UPopover>
                        <UButton color="neutral" variant="subtle" icon="i-lucide-calendar">
                            {{ startDateValue ? df.format(startDateValue.toDate(getLocalTimeZone())) : 'Select a date'
                            }}
                        </UButton>
                        <template #content>
                            <UCalendar v-model="startDateValue" class="p-2" />
                        </template>
                    </UPopover>
                </UFormField>
                <UFormField label="End Date" name="endDate">
                    <UPopover>
                        <UButton color="neutral" variant="subtle" icon="i-lucide-calendar">
                            {{ endDateValue ? df.format(endDateValue.toDate(getLocalTimeZone())) : 'Select a date' }}
                        </UButton>
                        <template #content>
                            <UCalendar v-model="endDateValue" class="p-2" />
                        </template>
                    </UPopover>
                </UFormField>
                <div class="flex gap-2">
                    <UButton color="primary" type="submit">{{ isNewSeasonPending ? '...Saving' : 'Save' }}</UButton>
                    <UButton color="neutral" type="reset" variant="subtle" @click="cancelEdit">Cancel
                    </UButton>
                </div>
            </UForm>
        </div>
        <div v-if="isPending" class="flex justify-center my-10">
            <UIcon name="i-lucide-loader" loading size="lg" />
        </div>
        <div v-if="!isPending && !createState" class="mt-4 grid grid-cols-2 gap-4">
            <h1 v-if="allSeasons?.length === 0" class="text-2xl text-center my-10">No Seasons exist</h1>
            <UCard v-for="season in allSeasons" :key="season._id" class="mb-4">
                <template #header>
                    <div class="flex justify-between items-center">
                        <div>
                            <h2 class="text-xl">{{ season.name }}</h2>
                            <p>Starting Date: {{ season.startDate }}</p>
                            <p>End Date: {{ season.endDate ? season.endDate : 'Ongoing' }}</p>
                            <p>Active Season: {{ season.isActive ? 'Yes' : 'No' }}</p>
                        </div>
                        <div>

                        </div>
                        <div class="flex gap-2 items-center">
                            <UButton color="neutral" variant="ghost" @click="startEditSeason(season._id)"
                                class="hover:cursor-pointer">
                                <UIcon name="i-lucide-pencil" />
                            </UButton>

                            <UModal v-model:open="openModal" :closeable="true" title="Delete Season"
                                description="This action cannot be undone." :ui="{ footer: 'justify-end' }">
                                <UButton color="neutral" variant="ghost" class="hover:cursor-pointer text-red-500">
                                    <UIcon name="i-lucide-trash" />
                                </UButton>

                                <template #body>
                                    <p>Are you sure you want to delete season: {{ season.name }}</p>
                                </template>
                                <template #footer="{ close }">
                                    <UButton label="Cancel" color="neutral" variant="outline" @click="close" />
                                    <UButton label="Delete" color="error" @click="deleteSeason(season._id)" />
                                </template>
                            </UModal>
                        </div>
                    </div>
                </template>
            </UCard>
        </div>
    </div>

</template>