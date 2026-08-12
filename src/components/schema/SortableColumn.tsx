import { humanify } from '@servicestack/client'
import type { SortableColumnProps } from '../types'

export default function SortableColumn({ name = '', alias, sort = '', onChange }:SortableColumnProps) {
    const toggle = () => onChange?.(sort === name ? `-${name}` : sort === `-${name}` ? '' : name)
    return <div className="cursor-pointer flex items-center" onClick={toggle}><span>{alias ?? humanify(name)}</span>{sort === name ? <span aria-hidden>↑</span> : sort === `-${name}` ? <span aria-hidden>↓</span> : null}</div>
}
