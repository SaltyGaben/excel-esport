<script setup lang="ts">
import type { FormSubmitEvent } from '@nuxt/ui';
import * as v from 'valibot'
import { api } from '~~/convex/_generated/api';

const { data: allTracks, isPending: tracksPending } = useConvexQuery(api.tracks.getTracks);
const { mutate: createTrack, isPending: isNewTrackPending, error: saveTrackError } = useConvexMutation(api.tracks.createTrack);

const createState = ref(false)
const isPending = computed(() => tracksPending.value)
const toast = useToast()

const schema = v.object({
    name: v.string(),
    location: v.string(),
    lengthKm: v.number(),
    imageUrl: v.string()
})

type Schema = v.InferOutput<typeof schema>

const state = reactive<Schema>({
    name: '',
    location: '',
    lengthKm: 0,
    imageUrl: ''
})

const saveTrack = async (e: FormSubmitEvent<Schema>) => {
    await createTrack({ track: e.data })

    if (saveTrackError.value) {
        toast.add({
            title: 'Error',
            description: 'There was an error creating the track',
            icon: 'i-lucide-alert-circle',
            color: 'error'
        })
    }
    else {
        toast.add({
            title: 'Track created',
            description: 'The track has been created successfully',
            icon: 'i-lucide-check-circle',
            color: 'success'
        })
        createState.value = false
    }
}

const cancelEdit = () => {
    createState.value = false
    state.name = ''
    state.location = ''
    state.lengthKm = 0
    state.imageUrl = ''
}

</script>

<template>
    <div>
        <div class="flex justify-between items-center h-10 mb-4">
            <h1 class="text-4xl font-medium">Tracks</h1>
            <div v-if="!createState">
                <UButton @click="createState = true">Create Track</UButton>
            </div>
        </div>
        <div v-if="createState">
            <UForm :state="state" :schema="schema" @submit="saveTrack" class="flex flex-col gap-4">
                <UFormField label="Track name" name="name" required>
                    <UInput v-model="state.name" placeholder="Track name" />
                </UFormField>
                <UFormField label="Location" name="location" required>
                    <UInput v-model="state.location" placeholder="Location" />
                </UFormField>
                <UFormField label="Length (km)" name="lengthKm" required>
                    <UInput v-model="state.lengthKm" type="number" placeholder="Length in kilometers" />
                </UFormField>
                <UFormField label="Image URL" name="imageUrl" required>
                    <UInput v-model="state.imageUrl" placeholder="Image URL" />
                </UFormField>
                <div class="flex gap-2">
                    <UButton color="primary" type="submit">{{ isNewTrackPending ? '...Saving' : 'Save' }}</UButton>
                    <UButton color="neutral" type="reset" variant="subtle" @click="cancelEdit">Cancel
                    </UButton>
                </div>
            </UForm>
        </div>
        <div v-if="isPending" class="flex justify-center my-10">
            <UIcon name="i-lucide-loader" loading size="lg" />
        </div>
        <div v-if="!isPending && !createState">
            <h1 v-if="allTracks?.length === 0" class="text-2xl text-center my-10">No tracks exist</h1>
            <div class="grid grid-cols-3">
                <UCard v-for="track in allTracks" :key="track._id">
                    <h1>{{ track.name }}</h1>
                    <p>Length: {{ track.lengthKm }} km</p>
                    <p>Location: {{ track.location }}</p>
                </UCard>
            </div>

        </div>
    </div>
</template>