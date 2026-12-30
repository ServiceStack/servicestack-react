import { useCallback, useRef, useState } from 'react'

/** State that also has a ref to its latest value, for using it straight after changing it, before the component is rendered */
export function useLatestState<T>(initial: T) {
    const [state, setState] = useState(initial)
    const latest = useRef(state)
    const set = useCallback((value: T | ((prev: T) => T)) => {
        latest.current = typeof value === 'function' ? (value as (prev: T) => T)(latest.current) : value
        setState(latest.current)
    }, [])
    return [state, set, latest] as const
}
