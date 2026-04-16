import type { PredictPayload } from './types'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://127.0.0.1:8000'

type PredictResponse = {
  predicted_fare: number
}

export async function predictFare(payload: PredictPayload): Promise<number> {
  const response = await fetch(`${API_BASE_URL}/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    const message = await response.text()
    throw new Error(`Prediction failed: ${message}`)
  }

  const data = (await response.json()) as PredictResponse
  return data.predicted_fare
}
