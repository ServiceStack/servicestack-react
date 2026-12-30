// @ts-nocheck
import { mapGet } from '@servicestack/client'
import { formatValue, Formats } from '../../use/formatters'
import { useConfig } from '../../use/config'
import type { SchemaGridProps } from '../types'
import Icon from '../Icon'
import { rowSchema, useSchemas, visibleFromClass } from './useSchemas'
import { ariaSort, rowKeyDown } from '../../use/keyboard'

// custom columns can use the name of the column in any case
const slotOf = (slots,column) => slots && mapGet(slots,column)

export default function SchemaGrid({ items = [], schema, selectedColumns, headerTitles, isSelected, sortOf, onRowSelected, onHeaderSelected, renderHeader, visibleFrom, columnSlots, headerSlots }:SchemaGridProps) {
    const schemas = useSchemas()
    const { config } = useConfig()
    const properties = schema?.properties ?? {}
    const propOf = column => properties[column]
    const visibleColumns = (selectedColumns ?? Object.keys(properties)).filter(x => propOf(x)?.ui?.format?.method !== 'hidden')

    function refProperty(column) {
        const prop = propOf(column), ref = prop?.ui?.ref
        if (!ref) return null
        if (prop.type === 'object') return { name:column, ref }
        const expected = column.endsWith('Id') ? column.slice(0,-2) : null
        const found = Object.entries(properties).find(([name,p]) => p.type === 'object' && ((expected && name.toLowerCase() === expected.toLowerCase()) || p.ui?.ref?.selfId?.toLowerCase() === column.toLowerCase()))
            ?? Object.entries(properties).find(([,p]) => p.type === 'object' && p.ui?.ref?.model === ref.model)
        return found ? { name:found[0], ref } : null
    }
    function labelField(ref) {
        if (ref.refLabel) return ref.refLabel
        const props = rowSchema(schemas.model(ref.model))?.properties ?? {}
        return Object.entries(props).find(([name,p]) => p.type === 'string' && name !== ref.refId)?.[0] ?? null
    }
    const formatOf = prop => prop?.ui?.format ?? ((prop?.format === 'date-time' || prop?.format === 'date') ? Formats.date : prop?.format === 'time' ? Formats.time : null)
    function cellOf(item,column) {
        const prop = propOf(column), value = mapGet(item,column), found = refProperty(column)
        if (found) {
            const row = mapGet(item, found.name), field = labelField(found.ref), label = row && field ? mapGet(row,field) : null
            if (label != null) return { text:String(label), icon:found.ref.icon ?? config.tableIcon, title:String(label) }
        }
        if (Array.isArray(value) && (prop?.items?.type === 'object' || value.some(x => x && typeof x === 'object'))) {
            return { text:`${value.length} item${value.length === 1 ? '' : 's'}`, title:JSON.stringify(value,null,2) }
        }
        const title = value == null ? undefined : typeof value === 'object' ? JSON.stringify(value,null,2) : String(value)
        try { return { html:formatValue(value, formatOf(prop), { modelValue:item }), title } }
        catch { return { html:'', title:undefined } }
    }

    return <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700"><div className="overflow-x-auto"><table className="w-full text-sm">
        <thead className="bg-gray-50 dark:bg-gray-800"><tr>{visibleColumns.map(column => {
            const label = headerTitles?.[column] ?? propOf(column)?.title ?? column
            return <td key={column} role="columnheader" aria-sort={ariaSort(sortOf?.(column))} className={`${visibleFromClass(visibleFrom,column)} px-3 py-2 text-left font-semibold whitespace-nowrap text-gray-500 dark:text-gray-400`} onClick={e => onHeaderSelected?.(column,e)}>{slotOf(headerSlots,column) ? slotOf(headerSlots,column)({column,label}) : renderHeader ? renderHeader(column,label) : <span className="select-none">{label}</span>}</td>
        })}</tr></thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">{items.map((item,i) => <tr key={i} className={`${isSelected ? 'cursor-pointer hover:bg-yellow-50 dark:hover:bg-blue-900 ' : ''}${i % 2 === 0 ? 'bg-white dark:bg-black' : 'bg-gray-50 dark:bg-gray-800'}`} onClick={e => onRowSelected?.(item,e)} tabIndex={isSelected ? 0 : undefined} onKeyDown={isSelected ? rowKeyDown : undefined}>{visibleColumns.map((column,c) => {
            const cell = cellOf(item,column), slot = slotOf(columnSlots,column)
            const className = `${visibleFromClass(visibleFrom,column)} px-3 py-3 text-sm text-gray-500 dark:text-gray-400`
            if (slot) return <td key={c} className={className}>{slot(item)}</td>
            return <td key={c} className={className}><div className="max-w-[500px] flex items-center" title={cell.title}>{cell.icon && <Icon className="w-5 h-5 mr-1 shrink-0" image={cell.icon}/>} {cell.text != null ? <span className="min-w-0 truncate">{cell.text}</span> : <span className="min-w-0 truncate" dangerouslySetInnerHTML={{__html:cell.html}} />}</div></td>
        })}</tr>)}</tbody>
    </table></div></div>
}
