// React Component Type Definitions
import type { ReactNode, CSSProperties } from 'react'
import type { Apis } from '../use/metadata'
import type {
  ResponseStatus, MetadataOperationType, InputProp, TableStyleOptions, Breakpoint, ApiRequest, MetadataType,
  InputInfo, AutoQueryConvention, ApiPrefs, GridAllowOptions, GridShowOptions, MetadataPropertyType,
  ApiResponseType, UploadedFile, ImageInfo, MarkdownInputOptions, RefInfo, FormatInfo, Column, AuthenticateResponse,
  ColumnSettings
} from '@/types'
import { ApiResult } from '@servicestack/client'

// Input Components
export interface TextInputProps {
  status?: ResponseStatus|null
  id: string
  type?: string
  inputClass?: string
  filterClass?:(cls:string) => string
  label?: string
  labelClass?: string
  help?: string
  placeholder?: string
  value?: string|number
  onChange?: (value:string) => void
}
export interface TextInputRef {
  focus(): void
}

export interface TextareaInputProps {
  status?: ResponseStatus|null
  id: string
  inputClass?: string
  filterClass?:(cls:string) => string
  label?: string
  labelClass?: string
  help?: string
  placeholder?: string
  value?: string
  onChange?: (value:string) => void
}

export interface SelectInputProps {
  status?: ResponseStatus
  id: string
  value?: string
  inputClass?: string
  filterClass?:(cls:string) => string
  label?: string
  labelClass?: string
  options?: any
  values?: string[]
  entries?: { key:string, value:string }[]
  onChange?: (value:string) => void
}

export interface CheckboxInputProps {
  value?: boolean
  status?: ResponseStatus
  id: string
  inputClass?: string
  filterClass?:(cls:string) => string
  label?: string
  labelClass?: string
  help?: string
  onChange?: (value:boolean) => void
}

export interface FileInputProps {
  multiple?: boolean
  status?: ResponseStatus|null
  id: string
  inputClass?: string
  filterClass?:(cls:string) => string
  label?: string
  labelClass?: string
  imageClass? : string
  help?: string
  placeholder?: string
  value?: string
  values?:string[]
  files?:UploadedFile[]
  onChange?: (value:string) => void
}

// JSON Schema Components
export type JsonSchema = Record<string, any>

export interface ApiKeyDialogProps {
  title?: string
  client?: any
  onDone?: () => void
  onSave?: (key:string) => void
}

export interface SchemaColumnProps {
  /** the smallest screen to show a column on, e.g. { cost:'sm' } or { notes:'never' } */
  visibleFrom?: Record<string,Breakpoint|'never'>|null
  /** replaces the titles of columns, e.g. { roomNumber:'Room No' } */
  headerTitles?: Record<string,string>|null
  /** custom cells, by column name */
  columnSlots?: Record<string,(row:any) => ReactNode>
  /** custom headers, by column name */
  headerSlots?: Record<string,(props:{column:string,label:string}) => ReactNode>
}

export interface AutoQuerySchemaProps extends SchemaColumnProps {
  /** the Data Model to load the AutoQuery Schema of, when not using `schema` */
  type?: string
  /** the names of the APIs to use, for a Data Model that has several of the same kind */
  apis?: string|string[]
  /** identifies this grid's saved preferences, for when several use the same Data Model */
  id?: string
  /** the columns to show, in order, e.g. "id,name" or ['id','name'] */
  selectedColumns?: string|string[]
  /** an /auto/{Model}.json document that's already been loaded */
  schema?: JsonSchema
  auth?: AuthenticateResponse|null
  client?: any
  take?: number
  /** toolbar buttons to hide, e.g. "downloadCsv,copyApiUrl" */
  hide?: string|string[]
  /** your own buttons to add to the toolbar */
  toolbarButtons?: (props:{ toolbarButtonClass:string }) => ReactNode
  modalSizeClass?: string
  fieldClass?: string
  /** after a row is created or updated, e.g. to show a message */
  onSave?: (response:any, info:AutoQuerySchemaSaved) => void
  /** after a row is deleted, with the row */
  onDelete?: (row:any) => void
}

export interface AutoQuerySchemaSaved {
  operation:"create"|"update"
  /** the values in the form */
  data:any
  /** the row before it was updated */
  row?:any
}

export interface ApiFormSchemaRenderProps {
  requestText:string
  curl:string
  request:any
  result:any
  error:any
  loading:boolean
  data:any
  execute:() => Promise<void>
  reset:() => void
}
export interface ApiFormSchemaProps {
  schema: JsonSchema
  client?: any
  value?: any
  autoExecute?: boolean
  syncUrl?: boolean
  fieldClass?: string
  onChange?: (value:any) => void
  onSuccess?: (value:{json:any,result:any}) => void
  onError?: (value:{error:any,result:any}) => void
  onExecute?: (value:{request:any,data:any}) => void
  onReset?: () => void
  children?: ReactNode|((props:ApiFormSchemaRenderProps) => ReactNode)
}

export interface JsonSchemaFormRef { validate:() => any; reset:() => void }
export interface JsonSchemaFormProps {
  schema?: JsonSchema|null
  value?: any
  data?: any
  status?: ResponseStatus|null
  readOnly?: boolean
  showTitle?: boolean
  wrapper?: boolean
  validateOn?: 'submit'|'change'
  onChange?: (value:any) => void
  children?: ReactNode
}

export interface JsonViewProps { value?:any; depth?:number }
export interface SchemaGridProps extends SchemaColumnProps {
  items?:any[]
  schema?:JsonSchema|null
  selectedColumns?:string[]|null
  isSelected?:((row:any)=>boolean)|null
  /** how each column is sorted, for screen readers */
  sortOf?:(column:string)=>"ASC"|"DESC"|null|undefined
  onRowSelected?:(row:any,ev?:React.MouseEvent)=>void
  onHeaderSelected?:(name:string,ev?:React.MouseEvent)=>void
  renderHeader?:(column:string,label:string)=>ReactNode
}
export interface SchemaInputProps {
  name:string
  prop:JsonSchema
  schema?:JsonSchema|null
  status?:ResponseStatus|null
  spanClass?:string|null
  model?:Record<string,any>|null
  value?:any
  onChange?:(value:any)=>void
}
export interface SchemaLookupProps {
  id:string
  prop:JsonSchema
  model:Record<string,any>
  status?:ResponseStatus|null
  label?:string|null
  help?:string|null
  className?:string
  onChange?:(model:Record<string,any>)=>void
}
export interface SchemaQuery { filters?:Record<string,any>; orderBy?:string; skip?:number }
export interface SchemaResultsRef { reload:() => Promise<void> }
export interface SchemaResultsProps extends SchemaColumnProps {
  schema:JsonSchema
  query?:SchemaQuery|null
  take?:number
  prefsKey?:string|null
  columnOrder?:string|string[]|null
  selectable?:boolean
  filterDefinitions?:AutoQueryConvention[]
  /** show a link to download all matching rows */
  showDownloadCsv?:boolean
  /** show a button to copy the URL of the API request */
  showCopyApiUrl?:boolean
  toolbar?:ReactNode
  onQuery?:(query:SchemaQuery)=>void
  onRowSelected?:(row:any,ev?:React.MouseEvent)=>void
  onLoaded?:(result:{results:any[];total:number})=>void
}
export interface SortableColumnProps {
  name?:string
  alias?:string
  sort?:string
  onChange?:(sort:string)=>void
}

// Button Components
export interface PrimaryButtonProps {
  type?: "submit" | "button" | "reset"
  href?: string
  color?: "blue" | "purple" | "red" | "green" | "sky" | "cyan" | "indigo"
  onClick?: () => void
  children?: ReactNode
  className?: string
  disabled?: boolean
}

export interface SecondaryButtonProps {
  type?: "submit" | "button" | "reset"
  href?: string
  onClick?: () => void
  children?: ReactNode
  className?: string
  disabled?: boolean
}

export interface OutlineButtonProps {
  type?: "submit" | "button" | "reset"
  href?: string
  onClick?: () => void
  children?: ReactNode
  className?: string
  disabled?: boolean
}

// Form Components
export interface AutoFormProps {
    type: string|InstanceType<any>|Function
    value?: ApiRequest|any
    heading?: React.ReactNode
    subHeading?: string
    showLoading?: boolean
    jsconfig?: string
    formStyle?: "slideOver" | "card"
    metaType?: MetadataType
    configureField?: (field:InputProp) => void
    configureFormLayout?: (field:InputProp[]) => void

    className?: string
    panelClass?: string
    bodyClass?: string
    formClass?: string
    innerFormClass?: string
    headerClass?: string
    buttonsClass?: string
    headingClass?: string
    subHeadingClass?: string
    submitLabel?: string
    allowSubmit?: (model:any) => boolean

    onSubmit?: (request:any) => Promise<ApiResult<any>>
    onSuccess?: (response:any) => void
    onError?: (error:ResponseStatus) => void
    onDone?: () => void
    onChange?: (value:any) => void
    children?: ReactNode
}

export interface AutoFormBaseProps {
  type: string|InstanceType<any>|Function
  formStyle?: "slideOver" | "card"
  className?: string
  panelClass?: string
  formClass?: string
  headingClass?: string
  subHeadingClass?: string
  buttonsClass?: string,
  heading?: React.ReactNode
  subHeading?: string
  autosave?: boolean
  showLoading?: boolean,
  showCancel?: boolean
  configureField?: (field:InputProp) => void
  configureFormLayout?: (field:InputProp[]) => void
  onDone?: () => void
  onSave?: (response:any) => void
  onError?: (error:ResponseStatus) => void
}

export interface AutoCreateFormProps extends AutoFormBaseProps {
  // Inherits all AutoFormProps
}

export interface AutoEditFormProps extends AutoFormBaseProps {
  value: any
  deleteType?: string|InstanceType<any>|Function
  onDelete?: (response:any) => void
}

export interface AutoViewFormProps {
  model: any
  apis?: Apis,
  typeName?: string,
  done?: Function,
  formStyle?: "slideOver" | "card"
  className?: string
  panelClass?: string
  formClass?: string
  headingClass?: string
  subHeadingClass?: string
  heading?: React.ReactNode
  subHeading?: string
  showLoading?: boolean
  deleteType?: string|InstanceType<any>|Function
  onDone?: () => void
  onSave?: (response:any) => void
  onDelete?: (response:any) => void
  onError?: (error:ResponseStatus) => void
}

// Additional Input Components
export interface TagInputProps {
  status?: ResponseStatus|null
  id: string
  type?: string
  inputClass?: string
  filterClass?:(cls:string) => string
  label?: string
  labelClass?: string
  help?: string
  value?: string|string[]
  delimiters?: string[]
  allowableValues?: string[]
  string?: boolean
  maxVisibleItems?: number
  converter?: (value:any) => string|string[]
  onChange?: (value:string|string[]) => void
}

export interface AutocompleteProps {
  status?: ResponseStatus|null
  id: string
  type?: string
  label?: string
  help?: string
  placeholder?: string
  multiple?: boolean
  required?: boolean
  options?: any[]
  value?: any
  match:(item:any,value:string) => boolean
  viewCount?: number
  pageSize?: number
  className?: string
  onChange?: (value:any[]|any) => void
  children?: ((item:any) => ReactNode) | ReactNode
}

export interface ComboboxProps {
    status?: ResponseStatus|null
    id: string
    value?: any,
    multiple?: boolean,
    options?: any
    values?: string[]
    entries?: { key:string, value:string }[],
    label?: string
    help?: string
    placeholder?: string
    className?: string
    onChange?: (value:any[]|any) => void
    children?: ((item:any) => ReactNode) | ReactNode
}

export interface ComboboxRef {
  toggle(expand:boolean): void
}

export interface DynamicInputProps {
  input: InputProp|InputInfo
  value: ApiRequest
  api: ApiResponseType|null
  onChange?: (value:any) => void
}

export interface LookupInputProps {
  id?: string
  status?: ResponseStatus|null
  input: InputProp|InputInfo
  metadataType: MetadataType
  value: any
  className?: string
  label?: string
  labelClass?: string
  help?: string
  onChange?: (value:any) => void
}

// Grid Components
export interface DataGridProps {
    items: any[]
    id?: string
    type?: string|InstanceType<any>|Function
    tableStyle?: TableStyleOptions
    selectedColumns?:string[]|string
    /** how each column is sorted, for screen readers */
    sortOf?:(column:string)=>"ASC"|"DESC"|null|undefined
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
    isSelected?:(row:any) => boolean
    headerTitle?:(name:string) => string
    headerTitles?: {[name:string]:string}
    visibleFrom?: {[name:string]:Breakpoint|"never"}
    rowClass?:(model:any,i:number) => string
    rowStyle?:(model:any,i:number) => CSSProperties | undefined
    onHeaderSelected?: (name:string, ev:React.MouseEvent) => void
    onRowSelected?: (item:any, ev:React.MouseEvent) => void
    /** render the cells of a column, e.g. { cost: row => <b>{row.cost}</b> } */
    columnSlots?: {[name:string]: React.ReactNode | ((row:any) => React.ReactNode)}
    /** render the header of a column, e.g. { cost: () => <i>Price</i> } */
    headerSlots?: {[name:string]: React.ReactNode | ((props:any) => React.ReactNode)}
    /** both of the above in one object, where headers have a -header suffix */
    slots?: {[name:string]: React.ReactNode | ((props:any) => React.ReactNode)}
}

export interface AutoQueryGridProps {
    filterDefinitions?: AutoQueryConvention[]
    id?: string
    apis?: string|string[]
    type?: string|InstanceType<any>|Function
    prefs?: ApiPrefs

    deny?: string|GridAllowOptions|GridAllowOptions[]
    hide?: string|GridShowOptions|GridShowOptions[]

    selectedColumns?:string[]|string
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

    headerTitle?:(name:string) => string
    headerTitles?: {[name:string]:string}
    visibleFrom?: {[name:string]:Breakpoint|"never"}
    rowClass?:(model:any,i:number) => string
    rowStyle?:(model:any,i:number) => CSSProperties | undefined
    modelTitle?: string
    newButtonLabel?: string

    apiPrefs?: ApiPrefs
    canFilter?:(column:string) => boolean
    disableKeyBindings?:(column:string) => boolean
    configureField?: (field:InputProp) => void
    skip?: number
    create?: boolean
    edit?: string|number
    filters?: any

    onHeaderSelected?: (name:string, ev:React.MouseEvent) => void
    onRowSelected?: (item:any, ev:React.MouseEvent) => void
    onNav?: (args:any) => void
}

// Modal Components
export interface ModalDialogProps {
  id?: string
  className?: string
  modalClass?: string
  sizeClass?: string
  closeButtonClass?: string
  configureField?: (field:InputProp) => void
  /** return false to keep the dialog open, e.g. to confirm discarding changes */
  canClose?: () => boolean
  children?: ReactNode
  onDone?: () => void
}

export interface SlideOverProps {
  id?: string
  title?: string
  subtitle?: React.ReactNode
  className?: string
  contentClass?: string
  children?: ReactNode
  onDone?: () => void
}

// Navigation Components
export interface BreadcrumbsProps {
  homeHref?: string
  homeLabel?: string
  className?: string
  children?: ReactNode
}

export interface BreadcrumbProps {
  href?: string
  title?: string
  className?: string
  children?: ReactNode
}

// Utility Components
export interface LoadingProps {
  imageClass?: string
  className?: string
  children?: ReactNode
}

export interface IconProps {
  image?: ImageInfo
  svg?: string
  src?: string
  alt?: string
  type?: string
  className?: string
}

export interface AlertProps {
    type?: "warn" | "info" | "error" | "success",
    hideIcon?: boolean
    className?: string
    children?: ReactNode
}

export interface AlertSuccessProps {
    message?: string
    className?: string
}

export interface ErrorSummaryProps {
  status?: ResponseStatus|undefined,
  except?: string | string[]
  className?: string
}

// Form Components
export interface AutoFormFieldsProps {
  value: ApiRequest
  type?: string
  metaType?: MetadataType
  api: {error?:ResponseStatus}|null
  formLayout?: InputInfo[]
  configureField?: (field:InputProp) => void
  configureFormLayout?: (field:InputProp[]) => void
  hideSummary?: boolean
  flexClass?: string
  divideClass?: string
  spaceClass?: string
  fieldsetClass?: string
  onChange?: (value:any) => void
}

export interface ConfirmDeleteProps {
  onDelete?: () => void
}

export interface DarkModeToggleProps {
  className?: string
}

export interface FormLoadingProps {
  icon?: boolean
  text?: string
  className?: string
}

// Format Components
export interface CellFormatProps {
  type: MetadataType,
  propType: MetadataPropertyType,
  value: Object
}

export interface PreviewFormatProps {
  value: any
  format?:FormatInfo
  includeIcon?: boolean
  includeCount?: boolean
  maxFieldLength?: number
  maxNestedFields?: number
  maxNestedFieldLength?: number
  className?: string
  /** for the icon of attachments */
  iconClass?: string
}

export interface HtmlFormatProps {
  value?: any,
  depth?: number
  fieldAttrs?: (k:string) => any
  classes?: (type:'object'|'array',tag:'div'|'table'|'thead'|'th'|'tr'|'td',depth:number,cls:string,index?:number) => string
}

export interface MarkupFormatProps {
  value: any,
  imageClass?: string
}

export interface MarkupModelProps {
  value: any,
  imageClass?: string
  tableClass?: string
  basicTrClass?: string
  basicThClass?: string
  basicTdClass?: string
  complexTitleTrClass?: string
  complexTitleTdClass?: string
  complexBodyTrClass?: string
  complexBodyTdClass?: string
}

// Additional Components
export interface InputDescriptionProps {
  id: string
  description: string
  className?: string
}

export interface TextLinkProps {
  color?: "blue" | "purple" | "red" | "green" | "sky" | "cyan" | "indigo"
  children?: ReactNode
}

export interface NavListProps {
  title?: string
  className?: string
  children?: ReactNode
}

export interface NavListItemProps {
  title: string
  href: string
  icon?: ImageInfo
  iconSvg?: string
  iconSrc?: string
  iconAlt?: string
  className?: string
}

export interface SettingsIconsProps {
  column: Column
  isOpen: boolean
}

export interface FilterViewsProps {
  definitions?: any[]
  columns?: any[]
}

export interface FilterColumnProps {
    definitions: AutoQueryConvention[]
    column: Column
    topLeft: { x:number, y:number }
    onDone?: () => void
    onSave?: (settings:ColumnSettings) => void
}

export interface QueryPrefsProps {
    id?: string
    columns: MetadataPropertyType[]
    prefs: ApiPrefs
    maxLimit?: number
    onDone?: () => void
    onSave?: (prefs:ApiPrefs) => void
}

export interface EnsureAccessProps {
  invalidAccess?: string
  className?: string
  alertClass?: string
  children?: ReactNode
  onDone?: () => void
}

export interface EnsureAccessDialogProps {
  title?: string
  subtitle?: string
  invalidAccess?: string
  className?: string
  alertClass?: string
  onDone?: () => void
}

export interface CloseButtonProps {
  buttonClass?: string
  title?: string
  className?: string
  onClose?: () => void
}

export interface ModalLookupProps {
  id?: string
  refInfo: RefInfo
  skip?: number
  prefs?: ApiPrefs
  selectedColumns?:string[]|string

  allowFiltering?: boolean|null
  showPreferences?: boolean|null
  showPagingNav?: boolean|null
  showPagingInfo?: boolean|null
  showResetPreferences?: boolean|null
  showFiltersView?: boolean|null
  className?: string
  toolbarButtonClass?: string

  canFilter?:(column:string) => boolean

  type?: string|InstanceType<any>|Function
  modelTitle?: string
  newButtonLabel?: string
  configureField?: (field:InputProp) => void
  onDone?: (item:any) => void
}

export interface TabsProps {
    tabs: {[name:string]:React.ComponentType }
    id?: string
    param?: string
    label?: (tab:string) => string
    selected?: string
    className?: string
    tabClass?: string
    bodyClass?: string
    url?:boolean
    clearQuery?:boolean
}

export interface SignInProps {
  provider?: string
  title?: string
  className?: string
  tabs?: boolean|"false"
  oauth?: boolean|"false"
  onLogin?: (auth:AuthenticateResponse) => void
}

export interface MarkdownInputProps {
  status?: ResponseStatus|null
  id: string
  className?: string
  inputClass?: string
  filterClass?:(cls:string) => string
  label?: string
  labelClass?: string
  help?: string
  placeholder?: string
  value?: string

  counter?: boolean
  rows?: number
  //rules
  errorMessages?: string[]
  lang?: string
  autoFocus?: boolean
  disabled?: boolean
  helpUrl?: string
  hide?: string|MarkdownInputOptions|MarkdownInputOptions[]
  onChange?: (value:string) => void
  onClose?: () => void
}

export interface SidebarLayoutRef {
  show(): void
  hide(): void
  toggle(show:boolean): void
}

export interface SidebarLayoutProps {
  className?: string
  children?: ReactNode
  mobileTitlebar?: ReactNode
}
