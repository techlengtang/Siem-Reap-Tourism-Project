
<script setup lang="ts">
import { ArrowRight, ArrowUp, Copy, RotateCcw, StopCircle } from '@lucide/vue'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'

import BaseButton from '@/components/common/BaseButton.vue'
import DestinationCard from '@/components/destination/DestinationCard.vue'
import SourceReference from '@/components/search/SourceReference.vue'
import { getPublicEnv } from '@/config/runtimeEnv'
import { useToast } from '@/composables/toastService'
import { ServiceError } from '@/services/apiError'
import { askService } from '@/services/askService'
import type { AskMode, AskResponse } from '@/types/ask.types'
import { numberedAskCitations } from '@/utils/askResponseMapper'
import { ASK_QUESTION_MAX_CODE_POINTS, validateAskQuestion } from '@/utils/askValidation'

const props = defineProps<{ active: boolean }>()
const emit = defineEmits<{ search: [query: string] }>()

const question = ref('')
const submittedQuestion = ref('')
const response = ref<AskResponse | null>(null)
const isLoading = ref(false)
const errorMessage = ref('')
const validationMessage = ref('')
const suggestedQuestions = ref<string[]>([])

const state = ref<
    'initial' | 'answered' | 'insufficient' | 'out-of-scope' | 'failed' | 'cancelled'
>('initial')

const questionInput = ref<HTMLTextAreaElement | null>(null)

const dataMode = getPublicEnv().dataMode
const isDevelopmentMock = import.meta.env.DEV && dataMode === 'mock'
const available = dataMode === 'api' || isDevelopmentMock

const selectedMode = ref<AskMode>('extractive')

const { showToast } = useToast()

const characterCount = computed(() => Array.from(question.value).length)

const numberedCitations = computed(() =>
    response.value ? numberedAskCitations(response.value) : [],
)

const citationsById = computed(
    () => new Map(numberedCitations.value.map((citation) => [citation.id, citation])),
)

const answerText = computed(() => {
    if (!response.value) return ''

    const paragraphs = response.value.paragraphs
        .map((paragraph) =>
            paragraph.segments
                .map((segment) => {
                    if (segment.type === 'text') return segment.text

                    const citation = citationsById.value.get(segment.citationId)
                    return citation ? `[${citation.number}]` : ''
                })
                .join(''),
        )
        .join('\n\n')

    const sources = numberedCitations.value
        .map((citation) => {
            const publisher = citation.publisher ? ` — ${citation.publisher}` : ''
            return `[${citation.number}] ${citation.title}${publisher} — passage ${citation.passageId}`
        })
        .join('\n')

    return sources ? `${paragraphs}\n\nSources:\n${sources}` : paragraphs
})

let controller: AbortController | null = null
let generation = 0
let isDisposed = false

function cancelRequest(silent: boolean) {
    generation += 1
    controller?.abort()
    controller = null

    if (isLoading.value) {
        isLoading.value = false
        state.value = 'cancelled'

        if (!silent) {
            nextTick(() => questionInput.value?.focus())
        }
    }
}

watch(
    () => props.active,
    (active) => {
        if (!active) cancelRequest(true)
    },
)

async function submitQuestion() {
    if (isLoading.value || !available) return

    validationMessage.value = ''
    errorMessage.value = ''

    try {
        validateAskQuestion(question.value)
    } catch (cause) {
        validationMessage.value =
            cause instanceof ServiceError
                ? cause.message
                : 'Enter a question about Siem Reap.'
        return
    }

    controller?.abort()
    controller = new AbortController()

    const activeController = controller
    const currentGeneration = ++generation
    const rawQuestion = question.value

    submittedQuestion.value = rawQuestion
    response.value = null
    isLoading.value = true
    state.value = 'initial'

    try {
        const result = await askService.ask(
            {
                question: rawQuestion,
                mode: selectedMode.value,
            },
            activeController.signal,
        )

        if (currentGeneration !== generation) return

        response.value = result

        state.value =
            result.status === 'answered'
                ? 'answered'
                : result.status === 'out_of_scope'
                  ? 'out-of-scope'
                  : result.status === 'unavailable'
                    ? 'failed'
                    : 'insufficient'
    } catch (cause) {
        if (currentGeneration !== generation) return

        const serviceError =
            cause instanceof ServiceError
                ? cause
                : new ServiceError({
                      kind: 'unexpected',
                      message: 'The answer could not be prepared. Please try again.',
                  })

        if (serviceError.kind === 'cancelled') {
            state.value = 'cancelled'
        } else {
            errorMessage.value = serviceError.message
            state.value = 'failed'
        }
    } finally {
        if (currentGeneration === generation) {
            isLoading.value = false
        }
    }
}

async function copyAnswer() {
    try {
        await navigator.clipboard.writeText(answerText.value)
        showToast({ status: 'success', message: 'Answer copied.' })
    } catch {
        showToast({ status: 'error', message: 'Could not copy the answer.' })
    }
}

function askAnother() {
    cancelRequest(true)

    response.value = null
    submittedQuestion.value = ''
    question.value = ''
    validationMessage.value = ''
    errorMessage.value = ''
    state.value = 'initial'

    nextTick(() => questionInput.value?.focus())
}

function chooseSuggestion(value: string) {
    question.value = value
    validationMessage.value = ''

    nextTick(() => questionInput.value?.focus())
}

function viewSearchResults() {
    emit('search', submittedQuestion.value)
}

onMounted(() => {
    if (!available) return

    void askService.getSuggestedQuestions().then(
        (questions) => {
            if (!isDisposed) suggestedQuestions.value = questions
        },
        () => {
            suggestedQuestions.value = []
        },
    )
})

onBeforeUnmount(() => {
    isDisposed = true
    cancelRequest(true)
})
</script>

<template>
    <section class="ask-panel" aria-labelledby="ask-title">
        <div class="ask-panel__inner">
            <p v-if="isDevelopmentMock" class="ask-panel__demo-note">
                Demonstration answer using synthetic evidence. No language model is connected.
            </p>

            <div v-if="!available" class="ask-panel__unavailable" role="status">
                <h2 id="ask-title">Ask Angkor is not available yet.</h2>
                <p>Question answering is unavailable until its local service is connected.</p>
            </div>

            <template v-else>
                <!-- Answer mode selector -->
                <div class="ask-mode">
                    <label for="ask-mode">Answer mode</label>

                    <select id="ask-mode" v-model="selectedMode" :disabled="isLoading">
                        <option value="extractive">Level 1 — Extractive QA</option>
                        <option value="llm">Level 2 — Generative QA</option>
                    </select>

                    <p>
                        {{
                            selectedMode === 'extractive'
                                ? 'Finds answers directly from retrieved documents.'
                                : 'Uses the language model to generate an answer from retrieved evidence.'
                        }}
                    </p>
                </div>

                <!-- Question form -->
                <form class="ask-form" novalidate @submit.prevent="submitQuestion">
                    <label class="ask-form__label" for="ask-question">
                        Ask about Siem Reap
                    </label>

                    <div class="ask-form__controls">
                        <textarea
                            id="ask-question"
                            ref="questionInput"
                            v-model="question"
                            rows="2"
                            :disabled="isLoading"
                            :aria-invalid="validationMessage ? 'true' : undefined"
                            :aria-describedby="validationMessage ? 'ask-validation' : 'ask-hint'"
                            placeholder="Ask a question about Siem Reap…"
                            @input="validationMessage = ''"
                        />

                        <BaseButton
                            type="submit"
                            size="large"
                            :disabled="
                                isLoading ||
                                characterCount === 0 ||
                                characterCount > ASK_QUESTION_MAX_CODE_POINTS
                            "
                        >
                            <template #trailing>
                                <ArrowUp :size="18" />
                            </template>
                            Ask
                        </BaseButton>
                    </div>

                    <p
                        v-if="validationMessage"
                        id="ask-validation"
                        class="ask-form__error"
                        role="alert"
                    >
                        {{ validationMessage }}
                    </p>

                    <p v-else id="ask-hint" class="ask-form__hint">
                        {{ characterCount }} / {{ ASK_QUESTION_MAX_CODE_POINTS }} characters
                    </p>
                </form>

                <!-- Initial introduction -->
                <div v-if="state === 'initial' && !isLoading" class="ask-intro">
                    <h2 id="ask-title">Curious about Siem Reap?</h2>

                    <p>
                        Ask in your own words and explore answers supported by relevant documents.
                    </p>

                    <ul
                        v-if="suggestedQuestions.length"
                        class="ask-suggestions"
                        aria-label="Suggested questions"
                    >
                        <li v-for="suggestion in suggestedQuestions" :key="suggestion">
                            <button type="button" @click="chooseSuggestion(suggestion)">
                                {{ suggestion }}
                            </button>
                        </li>
                    </ul>
                </div>

                <!-- Loading -->
                <div v-if="isLoading" class="ask-status" role="status" aria-live="polite">
                    <span class="ask-status__indicator" aria-hidden="true" />
                    <p>Preparing your answer...</p>

                    <BaseButton variant="text" @click="cancelRequest(false)">
                        <template #leading>
                            <StopCircle :size="18" />
                        </template>
                        Stop
                    </BaseButton>
                </div>

                <!-- Answer -->
                <section
                    v-if="state === 'answered' && response"
                    class="ask-answer"
                    aria-labelledby="ask-answer-title"
                >
                    <p class="ask-answer__question-label">Your question</p>

                    <h2 class="ask-answer__question">
                        {{ submittedQuestion }}
                    </h2>

                    <h3 id="ask-answer-title">Answer</h3>

                    <p class="ask-answer__mode">
                        {{
                            response.mode === 'llm'
                                ? 'Level 2 — Generative QA'
                                : 'Level 1 — Extractive QA'
                        }}

                        <span v-if="response.confidence">
                            · Confidence: {{ response.confidence }}
                        </span>
                    </p>

                    <p
                        v-for="(paragraph, paragraphIndex) in response.paragraphs"
                        :key="paragraphIndex"
                    >
                        <template
                            v-for="(segment, segmentIndex) in paragraph.segments"
                            :key="segmentIndex"
                        >
                            <template v-if="segment.type === 'text'">
                                {{ segment.text }}
                            </template>

                            <template v-else-if="citationsById.has(segment.citationId)">
                                <RouterLink
                                    v-if="
                                        citationsById.get(segment.citationId)?.location
                                    "
                                    class="ask-answer__citation-link"
                                    :to="citationsById.get(segment.citationId)!.location!"
                                    :aria-label="
                                        `Open source ${citationsById.get(segment.citationId)!.number}`
                                    "
                                >
                                    [{{ citationsById.get(segment.citationId)!.number }}]
                                </RouterLink>

                                <a
                                    v-else-if="
                                        citationsById.get(segment.citationId)?.sourceUrl
                                    "
                                    class="ask-answer__citation-link"
                                    :href="
                                        citationsById.get(segment.citationId)!.sourceUrl!
                                    "
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    :aria-label="
                                        `Open original source ${citationsById.get(segment.citationId)!.number}`
                                    "
                                >
                                    [{{ citationsById.get(segment.citationId)!.number }}]
                                </a>

                                <span v-else>
                                    [{{ citationsById.get(segment.citationId)!.number }}]
                                </span>
                            </template>
                        </template>
                    </p>

                    <!-- Related destinations -->
                    <section
                        v-if="response.relatedDestinations.length"
                        class="ask-related"
                        aria-labelledby="ask-related-title"
                    >
                        <h3 id="ask-related-title">Related destinations</h3>

                        <div class="ask-related__grid">
                            <DestinationCard
                                v-for="item in response.relatedDestinations"
                                :key="item.destination.slug"
                                :destination="item.destination"
                            />
                        </div>
                    </section>

                    <!-- Supporting sources -->
                    <section class="ask-sources" aria-labelledby="ask-sources-title">
                        <h3 id="ask-sources-title">Supporting sources</h3>

                        <ol>
                            <li
                                v-for="citation in numberedCitations"
                                :key="citation.id"
                            >
                                <h4>
                                    <RouterLink
                                        v-if="citation.location"
                                        :to="citation.location"
                                    >
                                        {{ citation.title }}
                                    </RouterLink>

                                    <a
                                        v-else-if="citation.sourceUrl"
                                        :href="citation.sourceUrl"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        {{ citation.title }}
                                    </a>

                                    <span v-else>
                                        {{ citation.title }}
                                    </span>
                                </h4>

                                <p
                                    v-if="citation.publisher"
                                    class="ask-sources__publisher"
                                >
                                    {{ citation.publisher }}
                                    · Passage {{ citation.passageId }}
                                </p>

                                <p
                                    v-if="citation.excerpt"
                                    class="ask-sources__excerpt"
                                >
                                    {{ citation.excerpt }}
                                </p>

                                <SourceReference
                                    :title="citation.title"
                                    :url="citation.sourceUrl"
                                    :display-permission="citation.displayPermission"
                                />
                            </li>
                        </ol>
                    </section>

                    <!-- Answer actions -->
                    <div class="ask-actions">
                        <BaseButton variant="outline" @click="copyAnswer">
                            <template #leading>
                                <Copy :size="18" />
                            </template>
                            Copy answer
                        </BaseButton>

                        <BaseButton variant="text" @click="viewSearchResults">
                            <template #trailing>
                                <ArrowRight :size="18" />
                            </template>
                            View search results
                        </BaseButton>

                        <BaseButton variant="text" @click="askAnother">
                            <template #leading>
                                <RotateCcw :size="18" />
                            </template>
                            Ask another question
                        </BaseButton>
                    </div>
                </section>

                <!-- Insufficient evidence -->
                <section v-if="state === 'insufficient'" class="ask-state" role="status">
                    <h2>
                        There isn't enough supporting evidence to answer this question reliably.
                    </h2>

                    <p>
                        Try another question or explore the available documents with Search.
                    </p>

                    <div class="ask-actions">
                        <BaseButton variant="outline" @click="viewSearchResults">
                            Explore with Search
                        </BaseButton>

                        <BaseButton variant="text" @click="askAnother">
                            Ask another question
                        </BaseButton>
                    </div>
                </section>

                <!-- Out of scope -->
                <section v-if="state === 'out-of-scope'" class="ask-state" role="status">
                    <h2>Ask Angkor focuses on tourism in Siem Reap.</h2>

                    <p>
                        This question is outside that scope. You can explore tourism information
                        with Search.
                    </p>

                    <BaseButton variant="outline" @click="viewSearchResults">
                        Explore with Search
                    </BaseButton>
                </section>

                <!-- Error -->
                <section
                    v-if="state === 'failed'"
                    class="ask-state ask-state--error"
                    role="alert"
                >
                    <h2>
                        {{
                            response?.status === 'unavailable'
                                ? 'Ask Angkor is unavailable.'
                                : 'We couldn’t prepare this answer.'
                        }}
                    </h2>

                    <p>
                        {{
                            errorMessage ||
                            'Try again later, or continue with traditional Search.'
                        }}
                    </p>

                    <div class="ask-actions">
                        <BaseButton
                            v-if="response?.status !== 'unavailable'"
                            variant="outline"
                            @click="submitQuestion"
                        >
                            Try again
                        </BaseButton>

                        <BaseButton variant="text" @click="viewSearchResults">
                            Continue with Search
                        </BaseButton>
                    </div>
                </section>

                <!-- Cancelled -->
                <p
                    v-if="state === 'cancelled'"
                    class="ask-state__cancelled"
                    role="status"
                >
                    Answer request stopped.
                </p>
            </template>
        </div>
    </section>
</template>

<style scoped>
.ask-panel {
    padding-block: var(--space-8) var(--layout-section-gap);
    background: var(--semantic-surface-primary);
}

.ask-panel__inner {
    width: min(100%, var(--layout-max-reading));
    margin-inline: auto;
    padding-inline: var(--layout-page-padding);
}

.ask-panel__demo-note,
.ask-form__hint,
.ask-sources__publisher,
.ask-answer__mode {
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}

.ask-panel__demo-note {
    margin: 0 0 var(--space-5);
    padding-inline-start: var(--space-3);
    border-inline-start: 2px solid var(--semantic-action-primary);
}

/* Answer mode selector */
.ask-mode {
    display: grid;
    gap: var(--space-2);
    margin-bottom: var(--space-5);
}

.ask-mode label {
    color: var(--semantic-text-heading);
    font-weight: var(--type-heading-weight);
}

.ask-mode select {
    width: 100%;
    min-height: var(--input-height);
    padding: var(--space-3);
    border: 1px solid var(--semantic-border-decorative);
    border-radius: var(--radius-input);
    color: var(--semantic-text-primary);
    background: var(--semantic-surface-primary);
    font: inherit;
}

.ask-mode select:focus-visible {
    outline: 3px solid var(--semantic-focus-ring);
    outline-offset: 3px;
}

.ask-mode p {
    margin: 0;
    color: var(--semantic-text-secondary);
    font-size: var(--type-metadata-size);
}

.ask-form__label,
.ask-answer__question-label {
    display: block;
    margin-bottom: var(--space-2);
    color: var(--semantic-text-heading);
    font-weight: var(--type-heading-weight);
}

.ask-form__controls {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: end;
    gap: var(--space-3);
}

.ask-form textarea {
    width: 100%;
    min-width: 0;
    min-height: var(--input-height);
    padding: var(--space-3);
    border: var(--input-border-width) solid var(--semantic-text-secondary);
    border-radius: var(--radius-input);
    color: var(--semantic-text-primary);
    background: var(--semantic-surface-primary);
    font: inherit;
    line-height: var(--type-body-leading);
    resize: vertical;
}

.ask-form textarea:hover,
.ask-form textarea:focus-visible {
    border-color: var(--semantic-border-functional);
}

.ask-form textarea:focus-visible {
    outline: 3px solid var(--semantic-focus-ring);
    outline-offset: 3px;
}

.ask-form__hint,
.ask-form__error {
    margin: var(--space-2) 0 0;
}

.ask-form__error,
.ask-state--error {
    color: var(--semantic-status-error);
}

.ask-intro,
.ask-state {
    margin-top: var(--space-8);
}

.ask-intro h2,
.ask-state h2,
.ask-answer h2,
.ask-answer h3,
.ask-sources h3 {
    color: var(--semantic-text-heading);
}

.ask-intro h2,
.ask-state h2,
.ask-answer h2,
.ask-answer h3,
.ask-sources h3,
.ask-sources h4 {
    margin: 0 0 var(--space-3);
}

.ask-intro > p,
.ask-state > p {
    margin: 0;
    color: var(--semantic-text-secondary);
}

.ask-suggestions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    margin: var(--space-4) 0 0;
    padding: 0;
    list-style: none;
}

.ask-suggestions button {
    min-height: var(--button-height);
    padding: var(--space-2) var(--space-3);
    border: 1px solid var(--semantic-border-decorative);
    border-radius: var(--radius-input);
    color: var(--semantic-link);
    background: var(--semantic-surface-primary);
    text-align: left;
    cursor: pointer;
}

.ask-suggestions button:hover {
    border-color: var(--semantic-border-functional);
}

.ask-suggestions button:focus-visible {
    outline: 3px solid var(--semantic-focus-ring);
    outline-offset: 3px;
}

.ask-status {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    margin-top: var(--space-6);
}

.ask-status p {
    margin: 0;
}

.ask-status__indicator {
    width: 1rem;
    height: 1rem;
    border: 2px solid var(--semantic-action-primary);
    border-right-color: transparent;
    border-radius: 50%;
    animation: ask-spin 800ms linear infinite;
}

.ask-answer {
    margin-top: var(--space-8);
}

.ask-answer__question {
    overflow-wrap: anywhere;
}

.ask-answer__mode {
    margin: 0 0 var(--space-4);
}

.ask-answer > p {
    line-height: var(--type-body-leading);
    overflow-wrap: anywhere;
}

.ask-answer__citation-link,
.ask-sources a {
    color: var(--semantic-link);
    text-underline-offset: 0.15em;
}

.ask-sources {
    margin-top: var(--space-6);
    padding-top: var(--space-5);
    border-top: 1px solid var(--semantic-border-decorative);
}

.ask-related {
    margin-bottom: var(--space-6);
}

.ask-related__grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
    gap: var(--space-5);
}

.ask-sources ol {
    display: grid;
    gap: var(--space-4);
    margin: 0;
    padding-inline-start: var(--space-5);
}

.ask-sources li,
.ask-sources h4 {
    min-width: 0;
    overflow-wrap: anywhere;
}

.ask-sources h4 {
    font-size: var(--type-body-size);
}

.ask-sources__publisher,
.ask-sources__excerpt {
    margin: var(--space-2) 0;
}

.ask-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    margin-top: var(--space-5);
}

.ask-state__cancelled {
    margin-top: var(--space-4);
    color: var(--semantic-text-secondary);
}

@keyframes ask-spin {
    to {
        transform: rotate(360deg);
    }
}

@media (max-width: 39.999rem) {
    .ask-panel__inner {
        padding-inline: var(--space-5);
    }

    .ask-form__controls {
        grid-template-columns: minmax(0, 1fr);
    }

    .ask-form__controls :deep(.base-button) {
        width: 100%;
    }

    .ask-actions {
        align-items: stretch;
        flex-direction: column;
    }

    .ask-status {
        flex-wrap: wrap;
    }
}

@media (prefers-reduced-motion: reduce) {
    .ask-status__indicator {
        animation: none;
    }
}
</style>
