# DataGrid Component

## Default

In its most simple usage the DataGrid component can be used to render typed collections:

```tsx
<DataGrid items={tracks} />

const tracks = [
  { id: 1, name: "Everythings Ruined", artist: "Faith No More", album: "Angel Dust", year: 1992 },
  { id: 2, name: "Lightning Crashes", artist: "Live", album: "Throwing Copper", year: 1994 },
  { id: 3, name: "Heart-Shaped Box", artist: "Nirvana", album: "In Utero", year: 1993 },
  { id: 4, name: "Alive", artist: "Pearl Jam", album: "Ten", year: 1991 },
]
```

Use selected-columns to control which columns to display and header-titles to use different column names:

```tsx
<DataGrid 
  items={tracks} 
  selectedColumns={['year','album','name','artist']} 
  headerTitles={{ name:'Track' }} 
/>
```

## Simple Customizations

Which columns are shown and how they're rendered is customizable with custom column and header slots:

```tsx
<DataGrid 
  items={forecasts} 
  className="max-w-screen-md" 
  tableStyle={['stripedRows','uppercaseHeadings']}
  headerTitles={{ temperatureC:'TEMP. (C)', temperatureF:'TEMP. (F)' }}
  headerSlots={{
    'date-header': () => <span className="text-indigo-600">Date</span>
  }}
  columnSlots={{
    date: ({ date }) => new Intl.DateTimeFormat().format(new Date(date)),
    temperatureC: ({ temperatureC }) => <>{temperatureC}&deg;</>,
    temperatureF: ({ temperatureF }) => <>{temperatureF}&deg;</>,
    summary: ({ summary }) => summary
  }}
/>
```

## Responsive

A more advanced example showing how to implement a responsive datagrid defining what columns and Headers are visible at different screen sizes using visibleFrom to specify which columns to show from different Tailwind responsive breakpoints:

```tsx
<DataGrid 
  items={bookings}
  visibleFrom={{ name:'xl', bookingStartDate:'sm', bookingEndDate:'xl' }}
  onHeaderSelected={headerSelected}
  onRowSelected={rowSelected}
  isSelected={row => selected === row.id}
  columnSlots={{
    id: ({ id }) => <span className="text-gray-900">{id}</span>,
    name: ({ name }) => name,
    cost: ({ cost }) => <span dangerouslySetInnerHTML={{ __html: currency(cost) }} />,
    createdBy: ({ createdBy }) => <span>{createdBy}</span>
  }}
  headerSlots={{
    'roomNumber-header': () => <><span className="hidden lg:inline">Room </span>No</>,
    'bookingStartDate-header': () => <>Start<span className="hidden lg:inline"> Date</span></>,
    'bookingEndDate-header': () => <>End<span className="hidden lg:inline"> Date</span></>,
    'createdBy-header': () => <>Employee</>
  }}
/>
```

## Keyboard

Users can `Tab` to the headings when `onHeaderSelected` is used and select them with `Enter` or `Space`, and to the rows when `onRowSelected` is used and select them with `Enter`.

Use `sortOf` to tell screen readers how a column is sorted, by returning `ASC` or `DESC`:

```tsx
<DataGrid items={rows} sortOf={column => column === sortBy ? 'ASC' : null} />
```

## Using Formatters

Your App and custom templates can also utilize @servicestack/react's built-in formatting functions from:

```typescript
import { useFormatters } from '@servicestack/react'
```

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### DataGrid

```ts
interface DataGridProps {
  items: any[]  // default: []
  id?: string  // default: 'DataGrid'
  type?: string|InstanceType<any>|Function
  tableStyle?: TableStyleOptions  // default: "stripedRows"
  selectedColumns?: string[]|string
  sortOf?: (column:string)=>"ASC"|"DESC"|null|undefined  // how each column is sorted, for screen readers
  className?: string
  gridClass?: string
  grid2Class?: string
  grid3Class?: string
  grid4Class?: string
  tableClass?: string
  theadClass?: string
  tbodyClass?: string
  theadRowClass?: string
  theadCellClass?: string
  isSelected?: (row:any) => boolean
  headerTitle?: (name:string) => string
  headerTitles?: {[name:string]:string}
  visibleFrom?: {[name:string]:Breakpoint|"never"}
  rowClass?: (model:any,i:number) => string
  rowStyle?: (model:any,i:number) => CSSProperties | undefined
  onHeaderSelected?: (name:string, ev:React.MouseEvent) => void
  onRowSelected?: (item:any, ev:React.MouseEvent) => void
  columnSlots?: {[name:string]: React.ReactNode | ((row:any) => React.ReactNode)}  // render the cells of a column, e.g. { cost: row => <b>{row.cost}</b> }
  headerSlots?: {[name:string]: React.ReactNode | ((props:any) => React.ReactNode)}  // render the header of a column, e.g. { cost: () => <i>Price</i> }
  slots?: {[name:string]: React.ReactNode | ((props:any) => React.ReactNode)}  // both of the above in one object, where headers have a -header suffix
  children?: React.ReactNode
}
```
