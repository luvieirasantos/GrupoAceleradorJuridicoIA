/**
 * Componentes UI
 *
 * Exportação centralizada de todos os componentes primitivos da interface.
 * Permite imports limpos como: import { Button, Input, Card } from '@/components/ui'
 */

// ============================================================================
// ALERTS
// ============================================================================
export { Alert, AlertTitle, AlertDescription } from "./alerts/alert"
export {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from "./alerts/alert-dialog"

// ============================================================================
// BUTTONS
// ============================================================================
export { Button, buttonVariants } from "./buttons/button"
export { ButtonGroup } from "./buttons/button-group"

// ============================================================================
// COMMAND
// ============================================================================
export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
} from "./command/command"

// ============================================================================
// DATA
// ============================================================================
export { Calendar } from "./data/calendar"
export {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from "./data/carousel"
export {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  ChartStyle,
} from "./data/chart"
export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
} from "./data/table"

// ============================================================================
// DISPLAY
// ============================================================================
export { AspectRatio } from "./display/aspect-ratio"
export { Avatar, AvatarImage, AvatarFallback } from "./display/avatar"
export { Badge, badgeVariants } from "./display/badge"
export { Empty } from "./display/empty"
export { Kbd } from "./display/kbd"

// ============================================================================
// FEEDBACK
// ============================================================================
export { Progress } from "./feedback/progress"
export { Skeleton } from "./feedback/skeleton"
export { Toaster } from "./feedback/sonner"
export { Spinner } from "./feedback/spinner"

// ============================================================================
// FORMS
// ============================================================================
export { Checkbox } from "./forms/checkbox"
export { Field } from "./forms/field"
export {
  Form,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
  FormField,
  useFormField,
} from "./forms/form"
export { Input } from "./forms/input"
export { InputGroup, InputGroupText } from "./forms/input-group"
export {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator,
} from "./forms/input-otp"
export { Label } from "./forms/label"
export { MultiSelect } from "./forms/multi-select"
export type { MultiSelectOption } from "./forms/multi-select"
export { RadioGroup, RadioGroupItem } from "./forms/radio-group"
export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
} from "./forms/select"
export { Switch } from "./forms/switch"
export { Textarea } from "./forms/textarea"

// ============================================================================
// LAYOUT
// ============================================================================
export {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "./layout/accordion"
export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
} from "./layout/card"
export {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "./layout/collapsible"
export {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "./layout/resizable"
export { ScrollArea, ScrollBar } from "./layout/scroll-area"
export { Separator } from "./layout/separator"
export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "./layout/sidebar"
export { Tabs, TabsList, TabsTrigger, TabsContent } from "./layout/tabs"

// ============================================================================
// MENUS
// ============================================================================
export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuGroup,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuRadioGroup,
} from "./menus/context-menu"
export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
} from "./menus/dropdown-menu"
export {
  Menubar,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarItem,
  MenubarSeparator,
  MenubarLabel,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarPortal,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarGroup,
  MenubarSub,
  MenubarShortcut,
} from "./menus/menubar"
export {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuContent,
  NavigationMenuTrigger,
  NavigationMenuLink,
  NavigationMenuIndicator,
  NavigationMenuViewport,
  navigationMenuTriggerStyle,
} from "./menus/navigation-menu"

// ============================================================================
// NAVIGATION
// ============================================================================
export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
} from "./navigation/breadcrumb"
export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "./navigation/pagination"

// ============================================================================
// OVERLAYS
// ============================================================================
export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogClose,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "./overlays/dialog"
export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
} from "./overlays/drawer"
export { HoverCard, HoverCardTrigger, HoverCardContent } from "./overlays/hover-card"
export { Popover, PopoverTrigger, PopoverContent } from "./overlays/popover"
export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
} from "./overlays/sheet"
export {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "./overlays/tooltip"

// ============================================================================
// TOGGLES
// ============================================================================
export { Toggle, toggleVariants } from "./toggles/toggle"
export { ToggleGroup, ToggleGroupItem } from "./toggles/toggle-group"

// ============================================================================
// UTILITIES
// ============================================================================
export { Item } from "./utilities/item"
export { Slider } from "./utilities/slider"
