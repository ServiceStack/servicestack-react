import { useEffect, useRef } from 'react'
import PrimaryButton from '../PrimaryButton'
import SecondaryButton from '../SecondaryButton'

/** Asks before closing a form that's been edited, in place of its buttons */
export default function DiscardChanges({ onKeep, onDiscard }:{ onKeep:() => void, onDiscard:() => void }) {
    const el = useRef<HTMLDivElement>(null)
    useEffect(() => {
        const prev = document.activeElement
        el.current?.querySelector('button')?.focus()
        return () => { if (prev instanceof HTMLElement && prev.isConnected) prev.focus() }
    }, [])
    return <div ref={el} role="alert" className="flex-1 flex flex-wrap items-center justify-end gap-2">
        <span className="flex-1 text-sm font-medium text-gray-900 dark:text-gray-100">Discard changes?</span>
        <SecondaryButton type="button" onClick={onKeep}>Keep editing</SecondaryButton>
        <PrimaryButton type="button" color="red" onClick={onDiscard}>Discard</PrimaryButton>
    </div>
}
