// @ts-nocheck
import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { mapGet } from '@servicestack/client'
import { Sole } from '../../use/config'
import type { SchemaResultsProps, SchemaResultsRef } from '../types'
import ErrorSummary from '../ErrorSummary'
import FilterColumn from '../grids/FilterColumn'
import QueryPrefs from '../grids/QueryPrefs'
import SchemaGrid from './SchemaGrid'
import { rowSchema as rowSchemaOf, schemaColumns } from './useSchemas'

export const resolvePath = (path,data) => path.replace(/\{(\w+)\}/g,(_,name) => encodeURIComponent(mapGet(data,name) ?? ''))
const EMPTY_QUERY = { filters:{}, orderBy:'', skip:0 }
const Portal = ({children}) => typeof document === 'undefined' ? null : createPortal(children, document.body)

const SchemaResults = forwardRef<SchemaResultsRef,SchemaResultsProps>(function SchemaResults({
    schema, query, take:initialTake = 25, prefsKey:givenPrefsKey, columnOrder, selectable = false, filterDefinitions,
    visibleFrom, headerTitles:givenTitles, columnSlots, headerSlots, toolbar, onQuery, onRowSelected, onLoaded,
}, ref) {
    const conventions = filterDefinitions ?? Sole.filterDefinitions
    const [rows,setRows] = useState<any[]>([])
    const [total,setTotal] = useState(0)
    const [listError,setListError] = useState<any>(null)
    const [showFilters,setShowFilters] = useState<any>(null)
    const [showPrefs,setShowPrefs] = useState(false)
    const [localQuery,setLocalQuery] = useState(EMPTY_QUERY)
    const q = query ?? localQuery
    const filters = q.filters ?? {}
    const orderBy = String(q.orderBy ?? '')
    const skip = Math.max(0,parseInt(String(q.skip)) || 0)
    const modelSchema = rowSchemaOf(schema)
    const modelProps = modelSchema?.properties ?? {}
    const prefsKey = givenPrefsKey || `auto:prefs:${schema?.name}`
    const loadPrefs = () => { try { return JSON.parse(localStorage.getItem(prefsKey) || '{}') || {} } catch { return {} } }
    const [prefs,setPrefs] = useState(loadPrefs)
    useEffect(() => setPrefs(loadPrefs()), [prefsKey])
    const take = prefs.take || initialTake
    const allNames = useMemo(() => columnOrder?.length ? schemaColumns(columnOrder,modelProps) : Object.keys(modelProps), [JSON.stringify(columnOrder),schema])
    const allColumns = allNames.map(name => ({ name }))
    const columns = prefs.selectedColumns?.length ? allNames.filter(c => prefs.selectedColumns.includes(c)) : allNames
    const titleOf = name => mapGet(givenTitles ?? {},name) || modelProps[name]?.title || name
    const headerTitles = Object.fromEntries(Object.keys(modelProps).map(name => [name,titleOf(name)]))

    function setQuery(next) {
        const value = { filters:{}, orderBy:'', skip:0, ...next }
        setLocalQuery(value)
        onQuery?.(value)
    }
    const metaProp = name => modelProps[name] ? { name, type:modelProps[name].type, isEnum:false } : null
    function describe(key) {
        for (const name of Object.keys(modelProps)) {
            const conv = conventions.find(c => c.value.replace('%',name) === key)
            if (conv) return { column:name, op:conv.name }
        }
        return { column:key, op:'=' }
    }
    const activeFilters = Object.entries(filters).map(([key,value]) => { const {column,op}=describe(key); return {key,value,op,label:titleOf(column)} })
    const filterCount = name => Object.keys(filters).filter(k => describe(k).column === name).length
    const sortOf = name => { const entry = orderBy.split(',').find(x => x.replace(/^-/,'') === name); return entry ? (entry.startsWith('-') ? 'DESC':'ASC') : null }
    const canFilter = name => !!metaProp(name) && !['object','array'].includes(modelProps[name]?.type)
    const clearFilter = key => setQuery({ filters:Object.fromEntries(Object.entries(filters).filter(([k]) => k !== key)), orderBy })
    const clearFilters = () => setQuery({ orderBy })
    function columnSettings(name) {
        const found = []
        for (const [key,value] of Object.entries(filters)) {
            const conv = conventions.find(c => c.value.replace('%',name) === key)
            if (conv) found.push({ key:conv.value, name:conv.name, value:String(value) })
        }
        return { filters:found, sort:sortOf(name) ?? undefined }
    }
    function onHeaderSelected(name,e) {
        if (!canFilter(name)) return
        const tableRect = e.currentTarget?.closest('TABLE')?.getBoundingClientRect()
        const meta = metaProp(name)
        if (!tableRect || !meta) return
        const width = 318
        setShowFilters({ column:{name:meta.name,type:meta.type,meta,settings:columnSettings(meta.name)}, topLeft:{x:Math.max(Math.floor(e.clientX + width/2),tableRect.x + width + 10),y:tableRect.y + 45} })
    }
    function onFilterSave(settings) {
        const name = showFilters?.column?.name
        setShowFilters(null)
        if (!name) return
        const next = {...filters}
        conventions.forEach(conv => delete next[conv.value.replace('%',name)])
        settings.filters.forEach(f => next[f.key.replace('%',name)] = f.value)
        const sorts = orderBy.split(',').filter(x => x && x.replace(/^-/,'') !== name)
        if (settings.sort) sorts.push((settings.sort === 'DESC' ? '-' : '') + name)
        setQuery({filters:next,orderBy:sorts.join(',')})
    }
    function onPrefsSave(value) {
        setPrefs(value)
        localStorage.setItem(prefsKey,JSON.stringify(value))
        setShowPrefs(false)
    }
    const canPrev = skip > 0
    const canNext = skip + take < total
    const lastPageSkip = Math.max(0,Math.floor((total - 1)/take)*take)
    const skipTo = value => setQuery({filters,orderBy,skip:Math.max(0,value)})

    async function loadRows() {
        if (!schema?.query) return
        setListError(null)
        let nextRows = [], nextTotal = 0
        try {
            const qs = new URLSearchParams(filters as any)
            if (orderBy) qs.set('orderBy',orderBy)
            qs.set('skip',String(skip)); qs.set('take',String(take)); if (!qs.has('include')) qs.set('include','total')
            const res = await fetch(resolvePath(schema.query.$id,filters) + '?' + qs,{headers:{Accept:'application/json'}})
            const json = res.status !== 204 ? await res.json() : {}
            if (!res.ok) throw mapGet(json,'responseStatus') || {message:`${res.status} ${res.statusText}`}
            nextRows = mapGet(json,'results') || []
            nextTotal = mapGet(json,'total') ?? (skip + nextRows.length)
            setRows(nextRows); setTotal(nextTotal)
        } catch(e) { setListError(e); setRows([]); setTotal(0) }
        onLoaded?.({results:nextRows,total:nextTotal})
    }
    const queryKey = JSON.stringify([schema?.query?.$id,filters,orderBy,skip,take])
    useEffect(() => { void loadRows() }, [queryKey])
    useImperativeHandle(ref,() => ({reload:loadRows}))

    const pageButton = enabled => `px-0.5 ${enabled ? 'text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400' : 'text-gray-400 dark:text-gray-500 cursor-not-allowed'}`
    const PageIcon = ({kind}) => {
        const paths = {
            first:'M18.41 16.59L13.82 12l4.59-4.59L17 6l-6 6l6 6zM6 6h2v12H6z',
            previous:'M15.41 7.41L14 6l-6 6l6 6l1.41-1.41L10.83 12z',
            next:'M10 6L8.59 7.41L13.17 12l-4.58 4.59L10 18l6-6z',
            last:'M5.59 7.41L10.18 12l-4.59 4.59L7 18l6-6l-6-6zM16 6h2v12h-2z',
        }
        return <svg className="w-7 h-7" viewBox="0 0 24 24" aria-hidden="true"><path d={paths[kind]} fill="currentColor"/></svg>
    }
    const renderHeader = (column,label) => <div className={`flex items-center justify-between gap-1 ${canFilter(column) ? 'cursor-pointer hover:text-gray-900 dark:hover:text-gray-50':''}`}><span className="mr-1 select-none">{label}</span><span className={filterCount(column) ? 'text-indigo-600 dark:text-indigo-400':'text-gray-400 dark:text-gray-500'}>{filterCount(column) ? '◆' : sortOf(column)==='ASC' ? '↑' : sortOf(column)==='DESC' ? '↓' : canFilter(column) ? '⌄' : ''}</span></div>

    return <div><div className="flex flex-wrap items-center gap-3 mb-3 min-h-9">
        <button type="button" onClick={() => setShowPrefs(true)} title="Query Preferences" className="rounded-md p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"><span className="sr-only">Query Preferences</span><svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" strokeWidth="1.5"><path d="M9 3H3.6a.6.6 0 0 0-.6.6v16.8a.6.6 0 0 0 .6.6H9M9 3v18M9 3h6M9 21h6m0-18h5.4a.6.6 0 0 1 .6.6v16.8a.6.6 0 0 1-.6.6H15m0-18v18" stroke="currentColor"/></svg></button>
        {schema.query && <div className="flex items-center"><button type="button" title="First page" disabled={!canPrev} onClick={() => skipTo(0)} className={pageButton(canPrev)}><span className="sr-only">First page</span><PageIcon kind="first"/></button><button type="button" title="Previous page" disabled={!canPrev} onClick={() => skipTo(skip-take)} className={pageButton(canPrev)}><span className="sr-only">Previous page</span><PageIcon kind="previous"/></button><button type="button" title="Next page" disabled={!canNext} onClick={() => skipTo(skip+take)} className={pageButton(canNext)}><span className="sr-only">Next page</span><PageIcon kind="next"/></button><button type="button" title="Last page" disabled={!canNext} onClick={() => skipTo(lastPageSkip)} className={pageButton(canNext)}><span className="sr-only">Last page</span><PageIcon kind="last"/></button></div>}
        {schema.query && <div className="px-2 text-gray-500 dark:text-gray-400 whitespace-nowrap">{total ? <span><span className="hidden xl:inline">Showing Results </span>{skip+1} - {Math.min(skip+rows.length,total)} of {total}</span> : !listError && <span>No Results</span>}</div>}
        {!!activeFilters.length && <div className="flex flex-wrap items-center gap-2">{activeFilters.map(f => <span key={f.key} className="inline-flex items-center gap-1 rounded-full pl-2.5 pr-1 py-0.5 text-xs bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">{f.label} {f.op} {String(f.value)}<button type="button" onClick={() => clearFilter(f.key)} title={`Remove ${f.label} filter`} className="rounded-full p-0.5 hover:bg-indigo-200 dark:hover:bg-indigo-800">×</button></span>)}<button type="button" onClick={clearFilters} className="text-xs text-gray-500 dark:text-gray-400 hover:underline">Clear all</button></div>}
        <span className="flex-1"/>{toolbar}
    </div>
    {listError && <ErrorSummary status={listError} className="mb-4"/>}
    <SchemaGrid items={rows} schema={modelSchema} selectedColumns={columns} headerTitles={headerTitles} visibleFrom={visibleFrom} columnSlots={columnSlots} headerSlots={headerSlots} isSelected={selectable ? (()=>false):undefined} onRowSelected={onRowSelected} onHeaderSelected={onHeaderSelected} renderHeader={renderHeader}/>
    {!rows.length && !listError && <div className="py-8 text-center text-xs text-gray-500 dark:text-gray-400">No results</div>}
    {showFilters && <Portal><FilterColumn definitions={conventions} column={showFilters.column} topLeft={showFilters.topLeft} onDone={() => setShowFilters(null)} onSave={onFilterSave}/></Portal>}
    {showPrefs && <Portal><QueryPrefs columns={allColumns} prefs={prefs} onDone={() => setShowPrefs(false)} onSave={onPrefsSave}/></Portal>}
    </div>
})

export default SchemaResults
