<script setup lang="ts">
import BaseButton from '@/components/common/BaseButton.vue'
import type { BooleanInsertionToken } from '@/utils/booleanQueryInsert'

const props = defineProps<{ query: string }>()

const emit = defineEmits<{
    insert: [token: BooleanInsertionToken]
    'update:query': [query: string]
    'focus-query': []
}>()

const operators: Array<{ token: BooleanInsertionToken; label: string }> = [
    { token: 'AND', label: 'Insert AND operator' },
    { token: 'OR', label: 'Insert OR operator' },
    { token: 'NOT', label: 'Insert NOT operator' },
    { token: '(', label: 'Insert opening parenthesis' },
    { token: ')', label: 'Insert closing parenthesis' },
]

const examples = [
    'temple AND architecture',
    'waterfall OR mountain',
    '(temple OR museum) AND history',
    'temple AND NOT market',
]

const syntax = [
    { operator: 'AND', description: 'Both terms or expressions must match.' },
    { operator: 'OR', description: 'At least one term or expression must match.' },
    { operator: 'NOT', description: 'Excludes matching terms or expressions.' },
    { operator: 'Parentheses', description: 'Group expressions to control evaluation order.' },
]

function chooseExample(example: string) {
    emit('update:query', example)
    emit('focus-query')
}
</script>

<template>
    <section class="boolean-helper" aria-labelledby="boolean-helper-title">
        <div class="boolean-helper__heading">
            <h3 id="boolean-helper-title">Boolean query helper</h3>
            <p>
                Combine search terms using logical operators to control which documents match your
                query.
            </p>
        </div>

        <div class="boolean-helper__operators" aria-label="Insert a Boolean operator">
            <BaseButton
                v-for="operator in operators"
                :key="operator.token"
                variant="outline"
                size="small"
                type="button"
                :aria-label="operator.label"
                @click="emit('insert', operator.token)"
            >
                {{ operator.token }}
            </BaseButton>
        </div>

        <dl class="boolean-helper__syntax">
            <div v-for="item in syntax" :key="item.operator">
                <dt>{{ item.operator }}</dt>
                <dd>{{ item.description }}</dd>
            </div>
        </dl>
        <p class="boolean-helper__precedence">
            Precedence: <strong>NOT</strong> before <strong>AND</strong> before <strong>OR</strong>.
            The retrieval backend validates Boolean syntax.
        </p>

        <div class="boolean-helper__examples">
            <h4>Try an example</h4>
            <div class="boolean-helper__example-list">
                <BaseButton
                    v-for="example in examples"
                    :key="example"
                    variant="text"
                    size="small"
                    type="button"
                    class="boolean-helper__example"
                    @click="chooseExample(example)"
                >
                    {{ example }}
                </BaseButton>
            </div>
            <p class="boolean-helper__draft" aria-live="polite">
                Current query: <span>{{ props.query || 'No query entered' }}</span>
            </p>
        </div>
    </section>
</template>

<style scoped>
.boolean-helper {
    display: grid;
    gap: var(--space-4);
    padding: var(--space-5);
    background: var(--semantic-surface-secondary);
}

.boolean-helper__heading h3,
.boolean-helper__examples h4 {
    margin: 0;
    color: var(--semantic-text-heading);
}

.boolean-helper__heading h3 {
    font-size: var(--type-h4-size);
    line-height: var(--type-section-leading);
}

.boolean-helper__heading p {
    max-width: var(--layout-max-reading);
    margin: var(--space-2) 0 0;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.boolean-helper__operators,
.boolean-helper__example-list {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
}

.boolean-helper__syntax {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-3) var(--space-5);
    margin: 0;
}

.boolean-helper__syntax div {
    min-width: 0;
}

.boolean-helper__syntax dt {
    color: var(--semantic-text-heading);
    font-weight: var(--type-heading-weight);
}

.boolean-helper__syntax dd {
    margin: var(--space-1) 0 0;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.boolean-helper__precedence,
.boolean-helper__draft {
    margin: 0;
    color: var(--semantic-text-secondary);
    line-height: var(--type-body-leading);
}

.boolean-helper__examples {
    display: grid;
    gap: var(--space-2);
}

.boolean-helper__example-list {
    align-items: flex-start;
}

.boolean-helper__example {
    max-width: 100%;
    overflow-wrap: anywhere;
    text-align: left;
}

.boolean-helper__draft span {
    overflow-wrap: anywhere;
    color: var(--semantic-text-primary);
}

@media (max-width: 39.999rem) {
    .boolean-helper {
        padding: var(--space-4);
    }

    .boolean-helper__syntax {
        grid-template-columns: 1fr;
    }
}
</style>
