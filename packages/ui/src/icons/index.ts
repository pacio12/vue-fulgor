import {
    House,
    Users,
    Settings,
    Package,
    Blocks, Check, ChevronDown, X, Search, Moon, Sun, CircleAlert, Form, Scaling, Minimize, TriangleAlert, CircleCheck,
    CircleX, Minus, ArrowDown, ArrowUp, ArrowUpDown, TableProperties, ChevronLeft, ChevronRight, ChevronsLeft,
    ChevronsRight,
    LogIn,
    LogOut,
    Cog,
    UserRoundCog,
    ListFilter,
    BookUser,
    Tag,
    Bell,
    Plus,
    Download,
    Trash,
    Pencil,
    Copy,
    MoreVertical,
    FileText,
    Table,
    Presentation,
    ToggleLeft,
    Menu,
    PanelLeft,
    MousePointer,
    LayoutTemplate,
    EllipsisVertical,
    Monitor,
    UserCircle,
    Layers,
    DollarSign,
    AtSign,
    Info,
    UserPlus,
    Mail,
    Server,
    Activity,
    Cpu,
    Filter,
    MoreHorizontal
} from '@lucide/vue'

const iconsMap = {
    house: House,
    users: Users,
    settings: Settings,
    package: Package,
    blocks: Blocks,
    check: Check,
    chevronDown: ChevronDown,
    x: X,
    search: Search,
    moon: Moon,
    sun: Sun,
    circleAlert: CircleAlert,
    triangleAlert: TriangleAlert,
    form: Form,
    scaling: Scaling,
    minimize: Minimize,
    circleCheck: CircleCheck,
    circleX: CircleX,
    minus: Minus,
    arrowDown: ArrowDown,
    arrowUp: ArrowUp,
    arrowUpDown: ArrowUpDown,
    tableProperties: TableProperties,
    chevronLeft: ChevronLeft,
    chevronsLeft: ChevronsLeft,
    chevronRight: ChevronRight,
    chevronsRight: ChevronsRight,
    logIn: LogIn,
    logOut: LogOut,
    gear: Cog,
    userGear: UserRoundCog,
    listFilter: ListFilter,
    bookUser: BookUser,
    mousePointer: MousePointer,
    tag: Tag,
    forms: Form,
    toggleLeft: ToggleLeft,
    bell: Bell,
    plus: Plus,
    download: Download,
    layoutTemplate: LayoutTemplate,
    menu: Menu,
    panelLeft: PanelLeft,
    trash: Trash,
    pencil: Pencil,
    copy: Copy,
    dotsVertical: EllipsisVertical,
    fileText: FileText,
    table: Table,
    presentation: Presentation,
    monitor: Monitor,
    userCircle: UserCircle,
    layers: Layers,
    dollar: DollarSign,
    at: AtSign,
    info: Info,
    userPlus: UserPlus,
    mail: Mail,
    moreVertical: MoreVertical,
    moreHorizontal: MoreHorizontal,
    server: Server,
    activity: Activity,
    cpu: Cpu,
    filter: Filter
}

type IconName = keyof typeof iconsMap

interface IconProps {
    name: IconName
    size?: number
    strokeWidth?: number
}

function getIconFromName(name: IconName) {
    return iconsMap[name];
}

export {
    getIconFromName
}
export type {
    IconProps,
    IconName
}