import { createContext, useContext } from 'react'

export const PageMotionContext = createContext(true)

export function usePageMotionReady() {
  return useContext(PageMotionContext)
}
