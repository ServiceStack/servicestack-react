// @ts-nocheck
import { useContext, useEffect, useMemo, useState } from 'react'
import { humanize } from '@servicestack/client'
import { JsonSchemaContext } from './JsonSchemaForm'
import {
    isPlainObject, resolveSchema, typeOf, isNullable, choicesOf, variantsOf,
    bestVariant, blankFor, widgetOf, fieldError, normalizePath, inputValue, INPUT_TYPES,
} from './jsonSchema'

const INPUT_CLASS = 'block w-full sm:text-sm rounded-md shadow-sm border-gray-300 dark:border-gray-600 dark:text-white dark:bg-gray-900 focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-slate-50 dark:disabled:bg-slate-900 disabled:text-slate-500'
const INPUT_ERROR_CLASS = 'block w-full sm:text-sm rounded-md shadow-sm border-red-500 text-red-900 dark:text-red-200 dark:bg-gray-900 focus:border-red-500 focus:ring-red-500'
const PANEL_CLASS = 'rounded-md border border-gray-200 dark:border-gray-700 overflow-hidden'
const HEADER_CLASS = 'flex items-center gap-2 px-2 py-1.5 bg-gray-50 dark:bg-gray-800/50'
const HEADER_BORDER = 'border-b border-gray-200 dark:border-gray-700'
const SMALL_BTN = 'px-2 py-0.5 text-xs rounded-md border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-40'
const ICON_BTN = 'p-1 rounded text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 disabled:opacity-40'

const Chevron = ({ expanded }) => <svg xmlns="http://www.w3.org/2000/svg" className={`size-3 transition-transform flex-shrink-0 ${expanded ? '' : '-rotate-90'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
const RemoveIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="size-3.5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>

export default function JsonSchemaNode({ schema:source = {}, model, field, path = '', label = '', required = false, bare = false }) {
    const ctx = useContext(JsonSchemaContext)
    const root = ctx.root
    const value = model[field]
    const base = useMemo(() => resolveSchema(source, root), [source, root])
    const variants = variantsOf(base)
    const [variant, setVariantIndex] = useState(() => variants ? bestVariant(variants, value, root) : 0)
    useEffect(() => { if (variants) setVariantIndex(bestVariant(variants, value, root)) }, [variants, value, root])
    const schema = variants ? (() => { const { oneOf, anyOf, ...rest } = base; return { ...rest, ...resolveSchema(variants[variant], root) } })() : base
    const itemChoices = typeOf(schema) === 'array' && schema.items ? choicesOf(resolveSchema(schema.items, root)) : null
    let widget = widgetOf(schema, value)
    if (widget === 'array' && itemChoices && schema['x-widget'] !== 'list') widget = 'checklist'
    const choices = choicesOf(schema)
    const heading = label || schema.title || ''
    const readOnly = ctx.readOnly || !!schema.readOnly
    const error = fieldError(ctx.status, path, ctx.leafCounts)
    const id = 'f-' + (normalizePath(path).replace(/\./g, '-') || 'root')
    const [expanded, setExpanded] = useState(() => !(value === undefined || value === null) && !schema['x-collapsed'])
    const [newKey, setNewKey] = useState('')

    const setValue = next => { model[field] = next; ctx.commit() }
    const materialize = () => {
        if (widget === 'array' && !Array.isArray(model[field])) model[field] = blankFor(schema, root)
        else if (widget === 'object' && !isPlainObject(model[field])) model[field] = blankFor(schema, root)
    }
    useEffect(() => {
        if (bare && (widget === 'array' || widget === 'object') && model[field] == null) {
            materialize()
            ctx.commit(false)
        }
    }, [])
    const toggle = () => {
        const next = !expanded
        if (next) { materialize(); ctx.commit(false) }
        setExpanded(next)
    }
    const items = Array.isArray(value) ? value : []
    const container = isPlainObject(value) ? value : {}
    const tuple = schema.prefixItems ?? (Array.isArray(schema.items) ? schema.items : null)
    const tupleEntries = tuple ?? []
    const firstExtra = tupleEntries.length
    const extraIndexes = items.map((_,i) => i).filter(i => i >= firstExtra)
    const atMax = schema.maxItems != null && items.length >= schema.maxItems
    const atMin = schema.minItems != null && items.length <= schema.minItems
    const extra = schema.additionalProperties
    const allowsNewKeys = extra === undefined ? !schema.properties : extra !== false
    const properties = widget !== 'object' ? [] : [
        ...Object.entries(schema.properties ?? {}),
        ...Object.keys(container).filter(k => !schema.properties?.[k]).map(k => [k, isPlainObject(extra) ? extra : {}]),
    ].map(([key, propSchema]) => {
        const s = resolveSchema(propSchema, root)
        const type = typeOf(s, container[key])
        const declared = !!schema.properties?.[key]
        return { key, schema:propSchema, order:s['x-order'] ?? 0, label:s.title || (declared ? humanize(key) : key),
            wide:type === 'object' || type === 'array' || s.format === 'textarea' || s['x-widget'] === 'textarea',
            removable:!declared, hidden:s['x-widget'] === 'hidden' }
    }).filter(p => !p.hidden).sort((a,b) => a.order - b.order)
    const childPath = key => path ? `${path}.${key}` : key
    const itemLabel = i => {
        const fixed = tuple?.[i]
        if (fixed) return resolveSchema(fixed, root).title ?? `#${i + 1}`
        const itemSchema = resolveSchema(schema.items, root)
        const item = items[i]
        const titleKey = itemSchema['x-titleKey']
        if (titleKey && isPlainObject(item) && item[titleKey]) return `${i + 1}. ${item[titleKey]}`
        if (itemSchema.title) return `${itemSchema.title} ${i + 1}`
        return isPlainObject(item) ? `${label || 'Item'} ${i + 1}` : ''
    }
    const describedBy = error ? `${id}-err` : schema.description ? `${id}-help` : undefined

    if (widget === 'hidden') return <div />
    if (widget === 'array') return <div className={PANEL_CLASS} role="group" aria-labelledby={`${id}-label`}>
        <div className={`${HEADER_CLASS} ${expanded ? HEADER_BORDER : ''}`}><button type="button" onClick={toggle} className="flex items-center gap-1.5 text-xs font-medium text-gray-600 dark:text-gray-300" id={`${id}-label`} aria-expanded={expanded}><Chevron expanded={expanded}/>{heading}{required && <span className="text-red-500">*</span>}</button><span className="text-xs text-gray-500">{items.length}</span>{schema.deprecated && <span className="text-xs italic text-gray-400">deprecated</span>}<div className="flex-1"/>{!readOnly && !tuple && <button type="button" disabled={atMax} className={SMALL_BTN} title={atMax ? `At most ${schema.maxItems}` : 'Add'} onClick={() => { const list = Array.isArray(model[field]) ? model[field] : (model[field] = []); list.push(blankFor(schema.items, root)); setExpanded(true); ctx.commit() }}>+ Add</button>}</div>
        {expanded && <div className="p-2 space-y-2">{tupleEntries.map((entry,i) => <JsonSchemaNode key={`t${i}`} schema={entry} model={items} field={i} path={`${path}[${i}]`} label={itemLabel(i)} />)}{extraIndexes.map(i => <div key={`i${i}`} className="group flex items-start gap-2"><div className="flex-1 min-w-0"><JsonSchemaNode schema={schema.items} model={items} field={i} path={`${path}[${i}]`} label={itemLabel(i)} /></div>{!readOnly && <div className="flex flex-col opacity-0 group-hover:opacity-100"><button type="button" className={ICON_BTN} disabled={i === firstExtra} title="Move up" onClick={() => { if (i <= firstExtra) return; items.splice(i - 1,0,items.splice(i,1)[0]); ctx.commit() }}>↑</button><button type="button" className={ICON_BTN} disabled={i === items.length - 1} title="Move down" onClick={() => { if (i >= items.length - 1) return; items.splice(i + 1,0,items.splice(i,1)[0]); ctx.commit() }}>↓</button><button type="button" className="p-1 rounded text-gray-400 hover:text-red-600 dark:hover:text-red-400 disabled:opacity-40" disabled={atMin} title="Remove" onClick={() => { items.splice(i,1); ctx.commit() }}><RemoveIcon/></button></div>}</div>)}{!items.length && <div className="px-1 py-2 text-xs italic text-gray-500">No entries yet</div>}{error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}</div>}
    </div>
    if (widget === 'checklist') return <div><span className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">{heading}{required && <span className="text-red-500">*</span>}</span><div className="flex flex-wrap gap-x-4 gap-y-1">{itemChoices.map(choice => <label key={String(choice.value)} className="inline-flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300"><input type="checkbox" checked={items.includes(choice.value)} disabled={readOnly} onChange={e => { const list = Array.isArray(model[field]) ? model[field] : (model[field] = []); const i = list.indexOf(choice.value); if (e.target.checked && i < 0) list.push(choice.value); else if (!e.target.checked && i >= 0) list.splice(i,1); ctx.commit() }} className="rounded border-gray-300 dark:border-gray-600 text-indigo-600 focus:ring-indigo-500" />{choice.label}</label>)}</div>{error ? <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p> : schema.description && <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{schema.description}</p>}</div>
    if (widget === 'object') return <div className={bare ? '' : PANEL_CLASS} role={bare ? undefined : 'group'} aria-labelledby={bare ? undefined : `${id}-label`}>
        {bare && variants && <div className="mb-2 flex justify-end"><VariantSelect /></div>}
        {heading && !bare && <div className={`${HEADER_CLASS} ${expanded ? HEADER_BORDER : ''}`}><button type="button" onClick={toggle} className="flex items-center gap-1.5 text-xs font-medium text-gray-600 dark:text-gray-300" id={`${id}-label`} aria-expanded={expanded}><Chevron expanded={expanded}/>{heading}{required && <span className="text-red-500">*</span>}</button>{schema.deprecated && <span className="text-xs italic text-gray-400">deprecated</span>}<div className="flex-1"/>{variants && <VariantSelect />}</div>}
        {(expanded || bare) && <div className={`grid grid-cols-1 md:grid-cols-2 gap-2 ${bare ? '' : 'p-2'}`}>{properties.map(prop => <div key={prop.key} className={prop.wide ? 'md:col-span-2' : ''}><div className="flex items-start gap-1"><div className="flex-1 min-w-0"><JsonSchemaNode schema={prop.schema} model={container} field={prop.key} path={childPath(prop.key)} label={prop.label} required={(schema.required ?? []).includes(prop.key)} /></div>{prop.removable && !readOnly && <button type="button" title={`Remove ${prop.key}`} className="mt-4 p-1 rounded text-gray-400 hover:text-red-600 dark:hover:text-red-400" onClick={() => { delete container[prop.key]; ctx.commit() }}><RemoveIcon/></button>}</div></div>)}{!properties.length && !allowsNewKeys && <div className="md:col-span-2 px-1 py-2 text-xs italic text-gray-500">No fields</div>}{allowsNewKeys && !readOnly && <div className="md:col-span-2 flex items-center gap-2"><input value={newKey} type="text" placeholder="New property" onChange={e => setNewKey(e.target.value)} onKeyUp={e => { if (e.key === 'Enter') addKey() }} className="px-2 py-1 text-xs rounded-md shadow-sm border-gray-300 dark:border-gray-600 dark:text-white dark:bg-gray-900"/><button type="button" onClick={addKey} disabled={!newKey.trim()} className={SMALL_BTN}>Add</button></div>}{error && <p className="md:col-span-2 text-xs text-red-600 dark:text-red-400">{error}</p>}</div>}
    </div>
    if (widget === 'checkbox') return <div><label className="inline-flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-gray-300"><input type="checkbox" checked={!!value} disabled={readOnly} onChange={e => setValue(e.target.checked)} aria-invalid={!!error} aria-describedby={describedBy} className="rounded border-gray-300 dark:border-gray-600 text-indigo-600 focus:ring-indigo-500" />{heading}{required && <span className="text-red-500">*</span>}</label><Help /></div>
    if (widget === 'radio') return <div><span className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">{heading}{required && <span className="text-red-500">*</span>}</span><div className="flex flex-wrap gap-x-4 gap-y-1">{choices.map(choice => <label key={String(choice.value)} className="inline-flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300"><input type="radio" name={id} value={String(choice.value)} checked={value === choice.value} disabled={readOnly} onChange={() => setValue(choice.value)} className="border-gray-300 dark:border-gray-600 text-indigo-600 focus:ring-indigo-500" />{choice.label}</label>)}</div><Help /></div>
    const inputClass = error ? INPUT_ERROR_CLASS : INPUT_CLASS
    return <div>{heading && <label htmlFor={id} className={`mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300 ${schema.deprecated ? 'italic opacity-70' : ''}`}>{heading}{required && <span className="text-red-500">*</span>}</label>}
        {widget === 'select' ? <select id={id} value={String(value)} disabled={readOnly || schema.const !== undefined} onChange={e => { if (e.target.value === String(null)) setValue(null); else setValue(choices.find(c => String(c.value) === e.target.value)?.value ?? e.target.value) }} aria-invalid={!!error} aria-describedby={describedBy} className={inputClass}>{isNullable(schema) && <option value={String(null)}>(none)</option>}{choices.map(choice => <option key={String(choice.value)} value={String(choice.value)}>{choice.label}</option>)}</select>
        : widget === 'number' ? <input id={id} type="number" step={typeOf(schema) === 'integer' ? 1 : (schema.multipleOf ?? 'any')} min={schema.minimum ?? schema.exclusiveMinimum} max={schema.maximum ?? schema.exclusiveMaximum} value={value ?? ''} disabled={readOnly} onChange={e => setValue(e.target.value === '' ? null : Number(e.target.value))} aria-invalid={!!error} aria-describedby={describedBy} className={inputClass}/>
        : widget === 'textarea' ? <textarea id={id} value={value ?? ''} disabled={readOnly} rows={3} spellCheck={false} maxLength={schema.maxLength} onChange={e => setValue(e.target.value)} aria-invalid={!!error} aria-describedby={describedBy} className={`${inputClass} resize-y`}/>
        : <input id={id} type={INPUT_TYPES[schema.format] ?? 'text'} value={inputValue(schema.format, value)} disabled={readOnly} placeholder={schema.examples?.[0] ?? schema.placeholder ?? ''} minLength={schema.minLength} maxLength={schema.maxLength} pattern={schema.pattern} onChange={e => setValue(e.target.value)} aria-invalid={!!error} aria-describedby={describedBy} className={inputClass}/>}<Help /></div>

    function Help() { return error ? <p id={`${id}-err`} className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p> : schema.description ? <p id={`${id}-help`} className="mt-1 text-xs text-gray-500 dark:text-gray-400">{schema.description}</p> : null }
    function VariantSelect() { return <select value={variant} onChange={e => {
        const i = Number(e.target.value); setVariantIndex(i)
        const next = resolveSchema(variants[i], root); const keep = isPlainObject(value) ? value : {}; const merged = blankFor(next, root)
        if (isPlainObject(merged)) for (const key of Object.keys(merged)) if (resolveSchema(next.properties?.[key], root).const === undefined && keep[key] !== undefined) merged[key] = keep[key]
        setValue(merged)
    }} disabled={readOnly} className="text-xs rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-900 dark:text-white py-0.5">{variants.map((branch,i) => <option key={i} value={i}>{resolveSchema(branch,root).title ?? `Option ${i + 1}`}</option>)}</select> }
    function addKey() { const key = newKey.trim(); if (!key) return; container[key] = isPlainObject(extra) ? blankFor(extra, root) : ''; setNewKey(''); ctx.commit() }
}
