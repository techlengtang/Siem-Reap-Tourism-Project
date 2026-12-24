import { readonly, ref } from 'vue'
import type { ToastMessage, ToastStatus } from '@/types/toast.types'

const messages = ref<ToastMessage[]>([])
let nextId = 1

export function useToast() {
    function showToast(input: { status: ToastStatus; message: string; title?: string }) {
        const notification: ToastMessage = { ...input, id: nextId++ }
        messages.value = [...messages.value, notification]
        return notification.id
    }

    function dismissToast(id: number) {
        messages.value = messages.value.filter((message) => message.id !== id)
    }

    return { messages: readonly(messages), showToast, dismissToast }
}
