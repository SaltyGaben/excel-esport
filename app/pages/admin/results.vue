<script setup lang="ts">
import type { FormSubmitEvent } from '@nuxt/ui';
import * as v from 'valibot';
import { api } from '~~/convex/_generated/api';

const { data: allEvents, isPending: eventsPending } = useConvexQuery(api.events.getAllEvents);
const { data: allUsers, isPending: usersPending } = useConvexQuery(api.users.getAllUsers);
const { mutate: createQualifyingResults, isPending: isPendingQualifyingResults, error: saveQualifyingResultsError } = useConvexMutation(api.results.saveQualifyingResults);

const eventList = computed(() => {
    if (!allEvents.value) return []
    return allEvents.value.map(e => ({
        label: e.name,
        value: e._id
    }))
})

const userList = computed(() => {
    if (!allUsers.value) return []
    return allUsers.value.map(u => ({
        label: u.username,
        value: u._id
    }))
})

const items = [
    {
        label: 'Event',
        icon: 'i-lucide-calendar',
        slot: 'event'
    },
    {
        label: 'Qualifying',
        icon: 'i-lucide-timer',
        slot: 'qualifying'
    },
    {
        label: 'Race',
        icon: 'i-lucide-flag',
        slot: 'race'
    }
]

const schema = v.object({
    eventId: v.string()
})

const qualifyingResultSchema = v.object({
    userId: v.string(),
    position: v.number(),
    bestLapTimeMs: v.string()
})

const raceResultSchema = v.object({
    userId: v.string(),
    position: v.number(),
    bestLapTimeMs: v.string(),
    pointsAwarded: v.number(),
    penaltiesSeconds: v.number(),
    disqualified: v.boolean(),
})

type Schema = v.InferOutput<typeof schema>
type QualifyingSchema = v.InferOutput<typeof qualifyingResultSchema>
type RaceSchema = v.InferOutput<typeof raceResultSchema>

const state = reactive<Partial<Schema & {
    qualifyingResults: Partial<QualifyingSchema>[]
    raceResults: Partial<RaceSchema>[]
}>>({})


const addQualiResult = () => {
    if (!state.qualifyingResults) {
        state.qualifyingResults = []
    }
    state.qualifyingResults.push({})
}

const removeQualiResult = (index: number) => {
    if (state.qualifyingResults) {
        state.qualifyingResults.splice(index, 1)
    }
}
const addRaceResult = () => {
    if (!state.raceResults) {
        state.raceResults = []
    }
    state.raceResults.push({})
}

const removeRaceResult = (index: number) => {
    if (state.raceResults) {
        state.raceResults.splice(index, 1)
    }
}

const saveResults = async (e: FormSubmitEvent<Schema>) => {
}
</script>

<template>
    <div>
        <h1 class="text-4xl mb-4">Register Race Results</h1>
        <UForm :state="state" :schema="schema" @submit="saveResults">
            <UTabs :items="items" class="min-h-40">
                <template #event>
                    <UFormField label="Event" name="eventId" class="mt-2">
                        <USelectMenu placeholder="Select an event" v-model="state.eventId" :items="eventList"
                            value-key="value" :loading="eventsPending" />
                    </UFormField>
                </template>

                <template #qualifying>
                    <UForm v-for="(result, index) in state.qualifyingResults" :key="index"
                        :name="`qualifyingResults.${index}`" :schema="qualifyingResultSchema" nested
                        class="flex gap-2 my-2">
                        <UFormField :label="!index ? 'Position' : undefined" name="position" class="w-20">
                            <UInput v-model="result.position" type="number" />
                        </UFormField>
                        <UFormField :label="!index ? 'Driver' : undefined" name="userId">
                            <USelectMenu placeholder="Select a user" v-model="result.userId" :items="userList"
                                value-key="value" :loading="usersPending" />
                        </UFormField>
                        <UFormField :label="!index ? 'Lap Time' : undefined" name="bestLapTimeMs">
                            <UInput v-model="result.bestLapTimeMs" />
                        </UFormField>
                        <UButton color="neutral" variant="ghost" @click="removeQualiResult(index)" class="self-end">
                            <UIcon class="size-6 text-red-500" name="i-lucide-trash-2" />
                        </UButton>
                    </UForm>
                    <UButton color="neutral" variant="subtle" size="md" @click="addQualiResult()">
                        Add Qualifying Result
                    </UButton>
                </template>

                <template #race>
                    <UForm v-for="(result, index) in state.raceResults" :key="index" :name="`raceResults.${index}`"
                        :schema="raceResultSchema" nested class="flex gap-2 my-2">
                        <UFormField :label="!index ? 'Position' : undefined" name="position" class="w-20">
                            <UInput v-model="result.position" type="number" />
                        </UFormField>
                        <UFormField :label="!index ? 'Driver' : undefined" name="userId">
                            <USelectMenu placeholder="Select a user" v-model="result.userId" :items="userList"
                                value-key="value" :loading="usersPending" />
                        </UFormField>
                        <UFormField :label="!index ? 'Fastest Lap Time' : undefined" name="bestLapTimeMs">
                            <UInput v-model="result.bestLapTimeMs" />
                        </UFormField>
                        <UFormField :label="!index ? 'Points Awarded' : undefined" name="bestLapTimeMs">
                            <UInput v-model="result.pointsAwarded" />
                        </UFormField>
                        <UFormField :label="!index ? 'Penalties in seconds' : undefined" name="bestLapTimeMs">
                            <UInput v-model="result.penaltiesSeconds" />
                        </UFormField>
                        <UButton color="neutral" variant="ghost" @click="removeRaceResult(index)" class="self-end">
                            <UIcon class="size-6 text-red-500" name="i-lucide-trash-2" />
                        </UButton>
                    </UForm>
                    <UButton color="neutral" variant="subtle" size="md" @click="addRaceResult()">
                        Add Race Result
                    </UButton>
                </template>
            </UTabs>
            <div class="flex justify-end">
                <UButton color="primary" type="submit" size="lg">Save</UButton>
            </div>
        </UForm>
    </div>
</template>