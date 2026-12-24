export type ToastStatus = 'success' | 'information' | 'warning' | 'error'

export interface ToastMessage {
    id: number
    status: ToastStatus
    message: string
    title?: string
}
