import { useState, useCallback } from 'react'
import { setYearsToUser } from '@/api/api'

export function useYearManagement(initialYears: number[] = []) {
  const [selectedYear, setSelectedYear] = useState(-1)
  const [years, setYearsState] = useState<number[]>([...initialYears])

  const addYear = (user: string) => {
    if (!user) return
    const minYear = years.length > 0 ? Math.min(...years) : new Date().getFullYear()
    const newYears = [...years, minYear - 1]
    setYearsState(newYears)
    setYearsToUser(user, newYears)
    localStorage.setItem('lastfm-years', JSON.stringify(newYears))
  }

  const setYears = useCallback((newYears: number[]) => {
    setYearsState(newYears)
  }, [])

  const selectYear = (year: number) => {
    setSelectedYear(year)
  }

  return { selectedYear, years, addYear, setYears, selectYear }
}
