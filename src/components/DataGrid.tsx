import React, { useMemo, useRef, CSSProperties } from 'react'
import type { Breakpoint, FormatInfo, MetadataPropertyType } from '@/types'
import type { DataGridProps } from '@/components/types'
import { form, grid } from './css'
import { humanify, map, uniqueKeys, mapGet } from '@servicestack/client'
import { useMetadata } from '@/use/metadata'
import { getTypeName } from '@/use/utils'
import CellFormat from './CellFormat'
import PreviewFormat from './PreviewFormat'
import { ariaSort, rowKeyDown } from '@/use/keyboard'

/** Header slots can be named after their column, e.g. name or name-header */
export function toHeaderSlots(headerSlots?: Record<string, any>) {
    return Object.fromEntries(Object.entries(headerSlots ?? {})
        .map(([name, slot]) => [name === 'header' || name.endsWith('-header') ? name : name + '-header', slot]))
}

export default function DataGrid({
    id = 'DataGrid',
    items = [],
    tableStyle = "stripedRows",
    type,
    selectedColumns,
    className,
    gridClass: gridClassProp,
    grid2Class: grid2ClassProp,
    grid3Class: grid3ClassProp,
    grid4Class: grid4ClassProp,
    tableClass: tableClassProp,
    theadClass: theadClassProp,
    tbodyClass: tbodyClassProp,
    theadRowClass: theadRowClassProp,
    theadCellClass: theadCellClassProp,
    isSelected,
    headerTitle,
    headerTitles,
    visibleFrom,
    sortOf,
    rowClass,
    rowStyle,
    onHeaderSelected,
    onRowSelected,
    slots: slotsProp,
    columnSlots: columnSlotsProp,
    headerSlots: headerSlotsProp,
    children,
}: DataGridProps & { children?: React.ReactNode }) {

    const refResults = useRef<HTMLDivElement>(null)

    const { typeOf, typeProperties } = useMetadata()

    const typeName = useMemo(() => getTypeName(type), [type])
    const metaType = useMemo(() => typeOf(typeName), [typeName, typeOf])
    const typeProps = useMemo(() => typeProperties(metaType), [metaType, typeProperties])

    // Extract slots from children or slots prop
    const slots = useMemo(() => {
        // If slots are provided as props, use them directly
        if (slotsProp || columnSlotsProp || headerSlotsProp) {
            return { ...slotsProp, ...toHeaderSlots(headerSlotsProp), ...columnSlotsProp } as { [key: string]: React.ReactNode }
        }

        // If children is an object (slot map), use it directly
        if (children && typeof children === 'object' && !React.isValidElement(children) && !Array.isArray(children)) {
            // Check if it's a plain object with string keys (not a Promise, not a React element)
            const obj = children as any
            // Plain objects have Object.prototype or null prototype
            const proto = Object.getPrototypeOf(obj)
            if (obj && typeof obj === 'object' && (proto === Object.prototype || proto === null)) {
                return obj as { [key: string]: React.ReactNode }
            }
        }

        // Otherwise, extract slots from React children with slot prop
        const slotMap: { [key: string]: React.ReactNode } = {}
        // Only use React.Children if we have valid React children
        if (children && (React.isValidElement(children) || Array.isArray(children))) {
            React.Children.forEach(children, child => {
                if (React.isValidElement(child) && (child.props as any).slot) {
                    slotMap[(child.props as any).slot] = child
                }
            })
        }
        return slotMap
    }, [slotsProp, columnSlotsProp, headerSlotsProp, children])

    const slotHeader = (column: string) => {
        const slotName = column.toLowerCase() + '-header'
        return Object.keys(slots).find(x => x.toLowerCase() === slotName)
    }

    const slotColumn = (column: string) => {
        return Object.keys(slots).find(x => x.toLowerCase() === column.toLowerCase())
    }

    const columnSlots = useMemo(() =>
        uniqueKeys(items).filter(k => !!(slots[k] || slots[k + '-header'])),
        [items, slots]
    )

    function headerFormat(column: string) {
        const title = headerTitles && mapGet(headerTitles, column) || column
        return headerTitle
            ? headerTitle(title)
            : humanify(title)
    }

    function columnProp(column: string): MetadataPropertyType | undefined {
        const columnLower = column.toLowerCase()
        return typeProps.find(x => x.name.toLowerCase() === columnLower)
    }

    function columnFormat(column: string): FormatInfo | null {
        const prop = columnProp(column)
        if (prop?.format)
            return prop.format
        if (prop?.type === 'TimeSpan' || prop?.type === 'TimeOnly')
            return { method: 'time' }
        return null
    }

    const cellBreakpoints: Record<Breakpoint | 'never', string> = {
        xs: 'xs:table-cell',
        sm: 'sm:table-cell',
        md: 'md:table-cell',
        lg: 'lg:table-cell',
        xl: 'xl:table-cell',
        '2xl': '2xl:table-cell',
        never: '',
    }

    function cellClass(column: string) {
        const breakpoint = visibleFrom && mapGet(visibleFrom, column) as Breakpoint
        return breakpoint && map(cellBreakpoints[breakpoint], cls => `hidden ${cls}`)
    }

    const gridClass = useMemo(() => gridClassProp ?? grid.getGridClass(tableStyle), [gridClassProp, tableStyle])
    const grid2Class = useMemo(() => grid2ClassProp ?? grid.getGrid2Class(tableStyle), [grid2ClassProp, tableStyle])
    const grid3Class = useMemo(() => grid3ClassProp ?? grid.getGrid3Class(tableStyle), [grid3ClassProp, tableStyle])
    const grid4Class = useMemo(() => grid4ClassProp ?? grid.getGrid4Class(tableStyle), [grid4ClassProp, tableStyle])
    const tableClass = useMemo(() => tableClassProp ?? grid.getTableClass(tableStyle), [tableClassProp, tableStyle])
    const tbodyClass = useMemo(() => tbodyClassProp ?? grid.getTbodyClass(tbodyClassProp), [tbodyClassProp])
    const theadClass = useMemo(() => theadClassProp ?? grid.getTheadClass(tableStyle), [theadClassProp, tableStyle])
    const theadRowClass = useMemo(() => theadRowClassProp ?? grid.getTheadRowClass(tableStyle), [theadRowClassProp, tableStyle])
    const theadCellClass = useMemo(() => theadCellClassProp ?? grid.getTheadCellClass(tableStyle), [theadCellClassProp, tableStyle])

    function getTableRowClass(item: any, i: number) {
        return rowClass
            ? rowClass(item, i)
            : grid.getTableRowClass(tableStyle, i, isSelected && isSelected(item) ? true : false, isSelected != null)
    }

    function getTableRowStyle(item: any, i: number): CSSProperties | undefined {
        return rowStyle
            ? rowStyle(item, i)
            : undefined
    }

    const visibleColumns = useMemo(() => {
        const ret = (typeof selectedColumns === 'string' ? selectedColumns.split(',') : selectedColumns) ||
            (columnSlots.length > 0 ? columnSlots : uniqueKeys(items))

        const formatMap = typeProps.reduce((acc: { [k: string]: FormatInfo | undefined }, x: MetadataPropertyType) =>
            { acc[x.name!.toLowerCase()] = x.format; return acc }, {})
        return ret.filter(x => formatMap[x.toLowerCase()]?.method !== 'hidden')
    }, [selectedColumns, columnSlots, items, typeProps])

    const handleHeaderSelected = (column: string, e: React.MouseEvent) => {
        if (onHeaderSelected) {
            onHeaderSelected(column, e)
        }
    }

    const handleRowSelected = (i: number, row: any, e: React.MouseEvent) => {
        if (onRowSelected) {
            onRowSelected(row, e)
        }
    }

    if (!items.length) return null

    return (
        <div ref={refResults} className={`${gridClass} ${className || ''}`}>
            <div className={grid2Class}>
                <div className={grid3Class}>
                    <div className={grid4Class}>
                        <table className={tableClass}>
                            <thead className={theadClass}>
                                <tr className={theadRowClass}>
                                    {visibleColumns.map(column => {
                                        const headerSlotName = slotHeader(column)
                                        const isOpen = false // You may want to pass this from parent or manage it

                                        return (
                                            <th
                                                key={column}
                                                aria-sort={ariaSort(sortOf?.(column))}
                                                className={`${cellClass(column)} ${theadCellClass} ${isOpen ? 'text-gray-900 dark:text-gray-50' : 'text-gray-500 dark:text-gray-400'}`}
                                                onClick={(e) => handleHeaderSelected(column, e)}
                                            >
                                                {(() => {
                                                    const headerSlot = slots[column + '-header'] || (headerSlotName && slots[headerSlotName])
                                                    if (headerSlot) {
                                                        if (typeof headerSlot === 'function') {
                                                            return (headerSlot as any)({ column, label: headerFormat(column) })
                                                        }
                                                        return headerSlot
                                                    }
                                                    if (slots.header) {
                                                        if (typeof slots.header === 'function') {
                                                            return (slots.header as any)({ column, label: headerFormat(column) })
                                                        }
                                                        return React.cloneElement(slots.header as React.ReactElement, { column, label: headerFormat(column) } as any)
                                                    }
                                                    const label = <span className="mr-1 select-none">{headerFormat(column)}</span>
                                                    return onHeaderSelected
                                                        ? <button type="button" style={{ textTransform: 'inherit' }} className="flex w-full justify-between items-center cursor-pointer">{label}</button>
                                                        : <div className="flex justify-between items-center">{label}</div>
                                                })()}
                                            </th>
                                        )
                                    })}
                                </tr>
                            </thead>
                            <tbody className={tbodyClass}>
                                {items.map((item, i) => (
                                    <tr
                                        key={i}
                                        className={getTableRowClass(item, i)}
                                        style={getTableRowStyle(item, i)}
                                        onClick={(e) => handleRowSelected(i, item, e)}
                                        tabIndex={onRowSelected ? 0 : undefined}
                                        onKeyDown={onRowSelected && rowKeyDown}
                                    >
                                        {visibleColumns.map(column => {
                                            const colSlotName = slotColumn(column)

                                            return (
                                                <td
                                                    key={column}
                                                    className={`${cellClass(column)} ${grid.tableCellClass}`}
                                                >
                                                    {(() => {
                                                        const colSlot = slots[column] || (colSlotName && slots[colSlotName])
                                                        if (colSlot) {
                                                            if (typeof colSlot === 'function') {
                                                                return (colSlot as any)(item)
                                                            }
                                                            return React.cloneElement(colSlot as React.ReactElement, item)
                                                        }
                                                        if (columnProp(column)) {
                                                            return <CellFormat type={metaType} propType={columnProp(column)!} value={item} />
                                                        }
                                                        return <PreviewFormat value={mapGet(item, column)} format={columnFormat(column)} />
                                                    })()}
                                                </td>
                                            )
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    )
}
