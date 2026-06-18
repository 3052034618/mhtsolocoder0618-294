import type { Response } from 'express'

export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
}

export function success<T>(res: Response, data: T, message: string = 'success'): void {
  res.json({
    code: 0,
    message,
    data,
  })
}

export function error(res: Response, message: string, code: number = 400): void {
  res.status(code).json({
    code,
    message,
    data: null,
  })
}
