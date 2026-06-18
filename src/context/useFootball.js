import { useContext } from 'react'
import { FootballContext } from './footballContext'

export function useFootball() {
  const context = useContext(FootballContext)
  if (!context) {
    throw new Error('useFootball must be used within FootballProvider')
  }
  return context
}
