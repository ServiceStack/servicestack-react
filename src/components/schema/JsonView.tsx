// @ts-nocheck
import { humanify, uniqueKeys } from '@servicestack/client'
import { formatValue, Formats } from '../../use/formatters'
import type { JsonViewProps } from '../types'

const isScalar = v => v == null || typeof v !== 'object'
const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
const isUrl = v => /^https?:\/\/\S+$/i.test(v) || /^\/[^\s"']*$/.test(v)
const isImage = v => /\.(png|jpe?g|gif|svg|webp|avif)(\?|$)/i.test(v)
const isDateish = v => /^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}|$)/.test(v)
const FOLD_DEPTH = 3

export function unwrapResponse(json) {
    if (!json || typeof json !== 'object' || Array.isArray(json)) return { data:json, key:null }
    const keys = Object.keys(json)
    const key = keys.find(k => k.toLowerCase() === 'results') ?? keys.find(k => k.toLowerCase() === 'result')
    return key == null || json[key] == null ? { data:json, key:null } : { data:json[key], key, envelope:json }
}

export default function JsonView({ value = null, depth = 0 }:JsonViewProps) {
    const str = typeof value === 'string' ? value : null
    const list = Array.isArray(value) ? value : null
    const entries = Object.entries(value ?? {}).map(([key,value]) => ({ key, label:humanify(key), value }))
    const date = str != null && isDateish(str)
    const image = str != null && isUrl(str) && isImage(str)
    const link = str == null ? null : isEmail(str) ? `mailto:${str}` : isUrl(str) && !image ? str : null
    // formatValue() returns HTML, but this is displayed as text
    let scalar = str != null && !str.startsWith('/Date(') ? str.trim() : formatValue(value)
    if (date) {
        const day = formatValue(str, Formats.date)
        scalar = !/[T ]\d{2}:\d{2}/.test(str) || /[T ]00:00(:00(\.0+)?)?(Z|[+-]00:00)?$/.test(str)
            ? day
            : `${day}, ${new Date(str).toLocaleTimeString(undefined, { hour:'2-digit', minute:'2-digit' })}`
    }

    if (value == null) return <span className="text-gray-400 dark:text-gray-600 italic">null</span>
    if (typeof value === 'boolean') return <span className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium ${value ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300' : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'}`}>
        <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d={value ? 'm4.5 12.75 6 6 9-13.5' : 'M6 18 18 6M6 6l12 12'} /></svg>{String(value)}
    </span>
    if (typeof value === 'number') return <span className="tabular-nums">{scalar}</span>
    if (date) return <time dateTime={value} title={value}>{scalar}</time>
    if (image) return <img src={value} alt={value} loading="lazy" className="max-h-16 rounded border border-gray-200 dark:border-gray-800" />
    if (link) return <a href={link} target={link.startsWith('mailto:') ? undefined : '_blank'} rel="noopener" className="text-indigo-600 dark:text-indigo-400 hover:underline break-all">{value}</a>
    if (isScalar(value)) return <span className="whitespace-pre-wrap break-normal min-w-max">{scalar}</span>
    if (list?.length === 0) return <span className="text-gray-400 dark:text-gray-600 italic">no items</span>
    if (list?.every(isScalar)) return <ol className="flex flex-wrap gap-1">{list.map((item,i) => <li key={i} className="rounded bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 text-xs"><JsonView value={item} depth={depth + 1} /></li>)}</ol>
    if (list) {
        const columns = uniqueKeys(list)
        return <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-800"><div className="overflow-x-auto">
            <table className="w-max min-w-full text-left"><caption className="caption-top px-3 py-1.5 text-left text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">{list.length} {list.length === 1 ? 'row' : 'rows'}</caption>
                <thead className="bg-gray-50 dark:bg-gray-900"><tr>{columns.map(k => <th key={k} scope="col" className="px-3 py-2 font-semibold whitespace-nowrap text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">{humanify(k)}</th>)}</tr></thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-800">{list.map((row,i) => <tr key={i} className={i % 2 ? 'bg-gray-50/60 dark:bg-gray-900/40' : ''}>{columns.map(k => <td key={k} className="px-3 py-2 align-top"><JsonView value={row?.[k]} depth={depth + 1} /></td>)}</tr>)}</tbody>
            </table>
        </div></div>
    }
    if (!entries.length) return <span className="text-gray-400 dark:text-gray-600 italic">no fields</span>
    if (depth >= FOLD_DEPTH) return <details className="group"><summary className="cursor-pointer text-xs text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 select-none">{entries.length} {entries.length === 1 ? 'field' : 'fields'}</summary><dl className="mt-1 grid grid-cols-[auto_auto] gap-x-3 gap-y-1 border-l-2 border-gray-200 dark:border-gray-800 pl-3 min-w-max">{entries.map(e => <div key={e.key} className="contents"><dt className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap pt-0.5">{e.label}</dt><dd className="min-w-max"><JsonView value={e.value} depth={depth + 1} /></dd></div>)}</dl></details>
    return <dl className={`grid grid-cols-[auto_auto] gap-x-3 min-w-max ${depth === 0 ? 'gap-y-2' : 'gap-y-1 border-l-2 border-gray-200 dark:border-gray-800 pl-3'}`}>{entries.map(e => <div key={e.key} className="contents"><dt className={`whitespace-nowrap text-gray-500 dark:text-gray-400 ${depth === 0 ? 'font-medium pt-0.5' : 'text-xs pt-0.5'}`}>{e.label}</dt><dd className="min-w-max"><JsonView value={e.value} depth={depth + 1} /></dd></div>)}</dl>
}
