import { httpClient } from '@/shared/api/httpClient'
import type { PaginatedResponse } from '@/shared/api/types'
import type { TrinksWebhookLog, TrinksWebhookLogStatus } from '@/modules/trinks/types/webhookLog'

export const trinksWebhookLogsApi = {
  list(params: { status?: TrinksWebhookLogStatus | ''; page?: number; perPage?: number } = {}) {
    const query = new URLSearchParams()
    if (params.status) query.set('status', params.status)
    if (params.page) query.set('page', String(params.page))
    query.set('per_page', String(params.perPage ?? 20))
    return httpClient<PaginatedResponse<TrinksWebhookLog>>(`/trinks/webhook-logs?${query.toString()}`)
  },
}
