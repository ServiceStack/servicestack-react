# AutoQueryGrid Component

AutoQueryGrid is a powerful component that provides a complete CRUD interface for your ServiceStack AutoQuery APIs.

## Default CRUD

By default you can create an AutoQueryGrid that allows authorized users the ability to Create, Read, Update & Delete records with just the DataModel:

```tsx
<AutoQueryGrid type="Booking" />
```

## Read Only

You can use apis to limit which AutoQuery APIs AutoQueryGrid should use, so if only the AutoQuery DTO is provided, the AutoQueryGrid will only be browsable in read-only mode:

```tsx
<AutoQueryGrid type="Booking" apis="QueryBookings" />
```

## Table Styles

The same DataGrid Table Styles can also be used to style AutoQueryGrid:

```tsx
<AutoQueryGrid type="Booking" tableStyle="verticalLines,uppercaseHeadings" />
```

## Custom AutoQueryGrid

Different AutoQueryGrid features can be hidden with hide and functionality disabled with deny:

```tsx
<AutoQueryGrid 
  type="Booking" 
  hide="pagingNav,copyApiUrl,downloadCsv" 
  deny="filtering" 
/>
```

## Limit Columns

By default AutoQueryGrid displays all public properties returned in its AutoQuery API which can be further limited with selectedColumns:

```tsx
<AutoQueryGrid 
  type="Booking" 
  selectedColumns={['id','name','roomType','roomNumber','cost']} 
/>
```

## Simple Responsive Columns

Using visibleFrom is a simple way to enable a responsive DataGrid by specifying at which Tailwind breakpoints columns should be visible from and headerTitles to use friendlier aliases for different columns:

```tsx
<AutoQueryGrid 
  type="Booking" 
  selectedColumns={['id','name','roomType','roomNumber','cost','bookingStartDate','bookingEndDate']}
  headerTitles={{ roomNumber:'Room', bookingStartDate:'Start', bookingEndDate:'End' }}
  visibleFrom={{ bookingStartDate:'lg', bookingEndDate:'xl' }}
/>
```

## Custom Responsive Columns

Which columns are displayed and how they're formatted are further customizable with column and header slots:

```tsx
<AutoQueryGrid 
  type="Booking" 
  visibleFrom={{ name:'xl', bookingStartDate:'sm', bookingEndDate:'xl', createdBy:'2xl' }}
  columnSlots={{
    id: ({ id }) => <span className="text-gray-900">{id}</span>,
    name: ({ name }) => name,
    cost: ({ cost }) => <span dangerouslySetInnerHTML={{ __html: currency(cost) }} />,
    createdBy: ({ createdBy }) => createdBy
  }}
  headerSlots={{
    'roomNumber-header': () => <><span className="hidden lg:inline">Room </span>No</>,
    'bookingStartDate-header': () => <>Start<span className="hidden lg:inline"> Date</span></>,
    'bookingEndDate-header': () => <>End<span className="hidden lg:inline"> Date</span></>,
    'createdBy-header': () => <>Employee</>
  }}
/>
```

## Custom Functionality

The column template slots can be leveraged to implement custom functionality, e.g. instead of navigating to separate pages to manage related data we can use a custom column to manage Booking Coupons from within the same grid:

```tsx
<AutoQueryGrid 
  type="Booking" 
  selectedColumns={['id','name','cost','bookingStartDate','bookingEndDate','discount']}
  columnSlots={{
    discount: ({ discount }) => (
      discount ? (
        <TextLink 
          className="flex items-end" 
          onClick={(e) => {
            e.stopPropagation()
            showCoupon(discount.id)
          }} 
          title={discount.id}
        >
          <Icon className="w-5 h-5 mr-1" type="Coupon" />
          <PreviewFormat value={discount.description} />
        </TextLink>
      ) : null
    )
  }}
/>
{coupon && (
  <AutoEditForm 
    type="UpdateCoupon" 
    value={coupon} 
    onDone={close} 
    onSave={close} 
  />
)}
```

## Global AutoQueryGrid Configuration

These features can also be disabled at a global level, applying to all AutoQueryGrid components with setConfig:

```typescript
import { useConfig } from '@servicestack/react'

const { setAutoQueryGridDefaults } = useConfig()

setAutoQueryGridDefaults({
  hide: ['pagingNav','copyApiUrl','downloadCsv']
})
```

<!-- API reference, generated from the source by scripts/docs.mjs -->

## API Reference

### AutoQueryGrid

```ts
interface AutoQueryGridProps {
  filterDefinitions?: AutoQueryConvention[]
  id?: string  // default: 'AutoQueryGrid'
  apis?: string|string[]
  type?: string|InstanceType<any>|Function
  prefs?: ApiPrefs
  deny?: string|GridAllowOptions|GridAllowOptions[]
  hide?: string|GridShowOptions|GridShowOptions[]
  selectedColumns?: string[]|string
  toolbarButtonClass?: string
  tableStyle?: TableStyleOptions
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
  headerTitle?: (name:string) => string
  headerTitles?: {[name:string]:string}
  visibleFrom?: {[name:string]:Breakpoint|"never"}
  rowClass?: (model:any,i:number) => string
  rowStyle?: (model:any,i:number) => CSSProperties | undefined
  modelTitle?: string
  newButtonLabel?: string
  apiPrefs?: ApiPrefs
  canFilter?: (column:string) => boolean
  disableKeyBindings?: (column:string) => boolean
  configureField?: (field:InputProp) => void
  skip?: number  // default: 0
  create?: boolean
  edit?: string|number
  filters?: any
  onHeaderSelected?: (name:string, ev:React.MouseEvent) => void
  onRowSelected?: (item:any, ev:React.MouseEvent) => void
  onNav?: (args:any) => void
  children?: ReactNode
  toolbar?: ReactNode
  toolbarButtons?: (props: { toolbarButtonClass: string }) => ReactNode
  createForm?: (props: { type: string; configure: (field: any) => void; done: () => void; save: () => Promise<void> }) => ReactNode
  editForm?: (props: { model: any; type: string; deleteType: string | null; configure: (field: any) => void; done: () => void; save: () => Promise<void> }) => ReactNode
  viewForm?: (props: { model: any; apis: Apis; done: () => void }) => ReactNode
  formHeader?: (props: { form: 'create' | 'edit'; formInstance: any; apis: Apis; type?: string; model?: any; id?: any; updateModel: (props: any) => void }) => ReactNode
  formFooter?: (props: { form: 'create' | 'edit'; formInstance: any; apis: Apis; type?: string; model?: any; id?: any; updateModel: (props: any) => void }) => ReactNode
  columnSlots?: Record<string, (props: any) => ReactNode>
  headerSlots?: Record<string, (props: any) => ReactNode>
}
```

Available from its `ref`:

```ts
interface AutoQueryGridRef {
  update: () => Promise<void>
  search: (args: any) => Promise<void>
  createRequestArgs: () => Record<string, any>
  reset: () => void
  createDone: () => void
  createSave: () => Promise<void>
  editDone: () => void
  editSave: () => Promise<void>
  forceUpdate: () => void
  setEdit: (props: any) => void
  edit: any
  createForm: any
  editForm: any
  apiPrefs: ApiPrefs
  results: any[]
  skip: number
  take: number
  total: number
}
```
