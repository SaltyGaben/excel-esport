<script setup lang="ts">
import * as v from 'valibot'
import { CalendarDate, DateFormatter, getLocalTimeZone, today } from '@internationalized/date'
import type { FormSubmitEvent } from '@nuxt/ui'
import type { Id } from '~~/convex/_generated/dataModel';
import { api } from '~~/convex/_generated/api';

type SeasonId = Id<'seasons'>
type TrackId = Id<'tracks'>

const toast = useToast()

const createState = ref(false)

const { data: allEvents, isPending: eventsPending } = useConvexQuery(api.events.getAllEvents);
const { data: allSeasons, isPending: seasonsPending } = useConvexQuery(api.seasons.getAllSeasons);
const { data: allTracks, isPending: tracksPending } = useConvexQuery(api.tracks.getTracks);
const { mutate: createEvent, isPending: isNewEventPending, error: saveEventError } = useConvexMutation(api.events.createRaceEvent);

const seasonItems = computed(() => {
    if (!allSeasons.value) return []
    return allSeasons.value.map(s => ({
        label: s.name,
        value: s._id
    }))
})

const trackItems = computed(() => {
    if (!allTracks.value) return []
    return allTracks.value.map(t => ({
        label: t.name,
        value: t._id
    }))
})

const isPending = computed(() => eventsPending.value || seasonsPending.value || tracksPending.value)

const schema = v.object({
    seasonId: v.string(),
    trackId: v.string(),
    name: v.string(),
    roundNumber: v.number(),
    date: v.string(),
    completed: v.boolean()
})

type Schema = v.InferOutput<typeof schema>

const df = new DateFormatter('sv-SE', {
    dateStyle: 'medium'
})

const date = shallowRef(new CalendarDate(today(getLocalTimeZone()).year, today(getLocalTimeZone()).month, today(getLocalTimeZone()).day))

const state = reactive<Schema>({
    seasonId: '',
    trackId: '',
    name: '',
    roundNumber: allSeasons.value?.length ?? 1,
    date: '',
    completed: false
})

watchEffect(() => {
    state.date = date.value ? date.value.toString() : ''
})

const saveEvent = async (event: FormSubmitEvent<Schema>) => {
    await createEvent({ event: event.data })

    if (saveEventError.value) {
        toast.add({
            title: 'Error',
            description: 'There was an error creating the race event',
            icon: 'i-lucide-alert-circle',
            color: 'error'
        })
    }
    else {
        toast.add({
            title: 'Race Event created',
            description: 'The race event has been created successfully',
            icon: 'i-lucide-check-circle',
            color: 'success'
        })
        createState.value = false
    }
}

const cancelEdit = () => {
    createState.value = false
    state.seasonId = ''
    state.trackId = ''
    state.name = ''
    state.roundNumber = allSeasons.value?.length ?? 1
    state.date = ''
    state.completed = false
}

</script>

<template>
    <div>
        <div class="flex justify-between items-center h-10">
            <h1 class="text-4xl font-medium">Race Events</h1>
            <div v-if="!createState">
                <UButton @click="createState = true">Create Race Event</UButton>
            </div>
        </div>
        <div v-if="createState">
            <UForm :state="state" :schema="schema" @submit.prevent="saveEvent" class="flex flex-col gap-4">
                <UFormField label="Event Name" name="name" required>
                    <UInput v-model="state.name" type="text" placeholder="Event name" />
                </UFormField>
                <UFormField label="Season" name="seasonId" class="mt-2" required>
                    <USelectMenu placeholder="Select a season" v-model="state.seasonId" :items="seasonItems"
                        value-key="value" :loading="seasonsPending" />
                </UFormField>
                <UFormField label="Track" name="trackId" class="mt-2" required>
                    <USelectMenu placeholder="Select a track" v-model="state.trackId" :items="trackItems"
                        value-key="value" :loading="tracksPending" />
                </UFormField>
                <UFormField label="Round Number" name="roundNumber" required>
                    <UInput v-model.number="state.roundNumber" type="number" placeholder="Round number" />
                </UFormField>
                <UFormField label="Date" name="date">
                    <UPopover>
                        <UButton color="neutral" variant="subtle" icon="i-lucide-calendar">
                            {{ date ? df.format(date.toDate(getLocalTimeZone())) : 'Select a date' }}
                        </UButton>
                        <template #content>
                            <UCalendar v-model="date" class="p-2" />
                        </template>
                    </UPopover>
                </UFormField>
                <UFormField label="Is event completed?" name="completed" required>
                    <USwitch v-model="state.completed" />
                </UFormField>
                <div class="flex gap-2">
                    <UButton color="primary" type="submit">{{ isNewEventPending ? '...Saving' : 'Save' }}</UButton>
                    <UButton color="neutral" type="reset" variant="subtle" @click="cancelEdit">Cancel
                    </UButton>
                </div>
            </UForm>
        </div>
        <div v-if="isPending" class="flex justify-center my-10">
            <UIcon name="i-lucide-loader" loading size="lg" />
        </div>
        <div v-if="!isPending && !createState" class="mt-4 grid grid-cols-2 gap-4">
            <h1 v-if="allEvents?.length === 0" class="text-2xl text-center my-10">No Race events exist</h1>
            <UCard v-for="event in allEvents" :key="event._id" class="mb-4">
                <template #header>
                    <div>
                        <h2 class="text-xl">{{ event.name }}</h2>
                        <p>Season: {{seasonItems.find((s) => event.seasonId === s.value)?.label}}</p>
                        <p>Track: {{trackItems.find((t) => event.trackId === t.value)?.label}}</p>
                        <p>Round Number: {{ event.roundNumber }}</p>
                        <p>Date: {{ event.date }}</p>
                        <p>Completed: {{ event.completed ? 'Yes' : 'No' }}</p>
                    </div>
                </template>
            </UCard>
        </div>
    </div>
</template>