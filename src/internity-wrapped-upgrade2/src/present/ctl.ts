import { createContext } from 'react'

/** Ref berisi fungsi "lewati animasi": mengembalikan true bila ada animasi yang dilewati. */
export type SkipRef = { current: (() => boolean) | null }
export const RevealCtl = createContext<SkipRef | null>(null)
