import React, { useState, useMemo, useEffect } from 'react'
import type { TabsProps } from '@/components/types'
import { humanize, queryString, rightPart } from '@servicestack/client'
import { pushState } from '@/use/utils'

export function Tabs(props: TabsProps) {
  const {
    tabs,
    id = 'tabs',
    param = 'tab',
    label,
    selected: initialSelected,
    className,
    tabClass = '',
    bodyClass = 'p-4',
    url = true,
    clearQuery = false,
  } = props

  const tabNames = useMemo(() => Object.keys(tabs), [tabs])

  const getLabel = (tab: string) => label ? label(tab) : humanize(tab)

  const [selected, setSelected] = useState<string>('')

  const select = (tab: string) => {
    setSelected(tab)
    if (url) {
      const firstTab = tabNames[0]
      pushState({ [param]: tab === firstTab ? undefined : tab }, clearQuery)
    }
  }

  const isSelected = (tab: string) => selected === tab

  const width = useMemo(() => `${100 / Object.keys(tabs).length}%`, [tabs])

  // Apps can create a new object with the same tabs each time they're rendered
  const tabsKey = tabNames.join()
  useEffect(() => {
    const selectTab = () => {
      let tab = initialSelected || tabNames[0]
      if (url) {
        const search = location.search ? location.search : location.hash.includes('?') ? '?' + rightPart(location.hash, '?') : ''
        const tabFromUrl = queryString(search)[param]
        if (tabFromUrl && tabNames.includes(tabFromUrl)) tab = tabFromUrl
      }
      setSelected(tab)
    }
    selectTab()
    if (!url) return
    window.addEventListener('popstate', selectTab)
    return () => window.removeEventListener('popstate', selectTab)
  }, [initialSelected, tabsKey, url, param])

  const keyDown = (e: React.KeyboardEvent) => {
    const move = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
    if (!move || e.ctrlKey || e.altKey || e.shiftKey || e.metaKey) return
    e.preventDefault()
    const next = (tabNames.indexOf(selected) + move + tabNames.length) % tabNames.length
    select(tabNames[next])
    ;(e.currentTarget.children[next] as HTMLElement).focus()
  }

  const SelectedComponent = selected ? tabs[selected] : null

  return (
    <div className={className}>
      <div className="sm:hidden">
        <label htmlFor={id} className="sr-only">Select a tab</label>
        <select
          id={id}
          name={id}
          className="block w-full rounded-md border-gray-300 dark:border-gray-700 dark:bg-black dark:text-gray-100 focus:border-indigo-500 focus:ring-indigo-500"
          value={selected}
          onChange={(e) => select(e.target.value)}
        >
          {tabNames.map((tab) => (
            <option key={tab} value={tab}>
              {getLabel(tab)}
            </option>
          ))}
        </select>
      </div>

      <div className="hidden sm:block">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="-mb-px flex" role="tablist" aria-label="Tabs" onKeyDown={keyDown}>
            {tabNames.map((tab) => (
              <a
                key={tab}
                href="#"
                id={`${id}-${tab}`}
                role="tab"
                aria-selected={isSelected(tab)}
                aria-controls={isSelected(tab) ? `${id}-panel` : undefined}
                tabIndex={isSelected(tab) ? 0 : -1}
                onClick={(e) => {
                  e.preventDefault()
                  select(tab)
                }}
                style={{ width }}
                className={
                  !isSelected(tab)
                    ? `border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-600 py-4 px-1 text-center border-b-2 font-medium text-sm ${tabClass}`
                    : `border-indigo-500 dark:border-indigo-400 text-indigo-600 dark:text-indigo-400 py-4 px-1 text-center border-b-2 font-medium text-sm ${tabClass}`
                }
              >
                {getLabel(tab)}
              </a>
            ))}
          </nav>
        </div>
      </div>

      <div id={`${id}-panel`} role="tabpanel" className={bodyClass}>
        {SelectedComponent && <SelectedComponent />}
      </div>
    </div>
  )
}
