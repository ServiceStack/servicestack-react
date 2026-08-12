// @ts-nocheck
import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { mapGet } from '@servicestack/client'
import { useConfig } from '../../use/config'
import type { SchemaLookupProps } from '../types'
import Icon from '../Icon'
import ModalDialog from '../ModalDialog'
import SchemaResults from './SchemaResults'
import { rowSchema, useSchemas } from './useSchemas'

export default function SchemaLookup({ id, prop, model, status, label:givenLabel, help, className, onChange }:SchemaLookupProps) {
    const schemas = useSchemas()
    const { config } = useConfig()
    const [open,setOpen] = useState(false)
    const [resolvedLabel,setResolvedLabel] = useState('')
    const refInfo = prop?.ui?.ref ?? null
    const refIcon = refInfo ? (refInfo.icon ?? config.tableIcon) : null
    const refSchema = refInfo ? schemas.model(refInfo.model) : null
    const value = mapGet(model,id)
    const display = resolvedLabel || (value ?? '') || `Select ${refInfo?.model ?? ''}`
    const error = (status?.errors ?? []).find(x => String(x.fieldName ?? '').toLowerCase() === id.toLowerCase())?.message ?? null
    const pickerColumns = useMemo(() => {
        const all = Object.keys(rowSchema(refSchema)?.properties ?? {})
        const lead = [refInfo?.refId,refInfo?.refLabel].filter(x => x && all.includes(x))
        return [...lead,...all.filter(x => !lead.includes(x))]
    },[refSchema,refInfo?.refId,refInfo?.refLabel])

    async function resolveLabel() {
        const ref = refInfo
        if (!ref?.refLabel || value == null || value === '') { setResolvedLabel(''); return }
        const sibling = Object.values(model).find(x => x && typeof x === 'object' && !Array.isArray(x) && mapGet(x,ref.refId) == value)
        if (sibling && mapGet(sibling,ref.refLabel)) { setResolvedLabel(String(mapGet(sibling,ref.refLabel))); return }
        const auto = await schemas.loadModel(ref.model)
        const api = auto?.query
        if (!api) return
        try {
            const res = await fetch(`${api.$id}?${new URLSearchParams({[ref.refId]:String(value),take:'1'})}`,{headers:{Accept:'application/json'}})
            const row = res.ok ? (mapGet(await res.json(),'results') ?? [])[0] : null
            if (row) setResolvedLabel(String(mapGet(row,ref.refLabel) ?? value))
        } catch { }
    }
    useEffect(() => { void resolveLabel() },[value,refInfo?.model,refInfo?.refLabel])
    useEffect(() => { if (open && refInfo?.model) void schemas.loadModel(refInfo.model) },[open,refInfo?.model])
    function pick(row) {
        model[id] = mapGet(row,refInfo.refId)
        setResolvedLabel(String(mapGet(row,refInfo.refLabel) ?? ''))
        setOpen(false)
        onChange?.(model)
    }
    function clear() { model[id]=null; setResolvedLabel(''); onChange?.(model) }

    return <div className={`lookup-field ${className ?? ''}`}><div className="flex justify-between"><label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300">{givenLabel}</label>{value != null && value !== '' && <div className="flex items-center"><span className="text-sm text-gray-500 dark:text-gray-400 pr-1">{String(value)}</span><button type="button" onClick={clear} title="clear" className="mr-1 rounded-md text-gray-400 hover:text-gray-500 dark:hover:text-gray-400"><span className="sr-only">Clear</span>×</button></div>}</div>
        <div className="mt-1 relative"><button type="button" onClick={() => setOpen(true)} className="lookup flex relative w-full bg-white dark:bg-black border border-gray-300 dark:border-gray-700 rounded-md shadow-sm pl-3 pr-10 py-2 text-left focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"><span className="w-full inline-flex truncate"><span className="text-blue-700 dark:text-blue-300 flex cursor-pointer">{refIcon && <Icon className="mr-1 w-5 h-5" image={refIcon}/>}<span>{String(display)}</span></span></span><span className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none text-gray-400">↕</span></button></div>
        {error ? <p className="mt-2 text-sm text-red-500">{error}</p> : help && <p className="mt-2 text-sm text-gray-500">{help}</p>}
        {open && typeof document !== 'undefined' && createPortal(<ModalDialog id={`${id}-lookup`} sizeClass="sm:max-w-6xl sm:w-full" onDone={() => setOpen(false)}><div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700"><h3 className="text-base font-semibold">Select {refInfo?.model}</h3></div><div className="px-6 py-4 max-h-[70vh] overflow-y-auto">{refSchema ? <SchemaResults schema={refSchema} prefsKey={`auto:prefs:${refInfo?.model}:lookup`} columnOrder={pickerColumns} selectable onRowSelected={pick}/> : <p className="py-8 text-center text-xs text-gray-500 dark:text-gray-400">Loading…</p>}</div></ModalDialog>,document.body)}
    </div>
}
