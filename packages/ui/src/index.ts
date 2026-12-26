// Must stay first: it fixes the order of the CSS layers.
import './assets/layers.css'

// Base
export { default as UiButton } from "./components/base/UiButton.vue";
export { default as UiBadge } from "./components/base/UiBadge.vue";
export { default as UiIcon } from "./components/base/UiIcon.vue";
export { default as UiCard } from "./components/base/UiCard.vue";
export { default as UiCheckbox } from "./components/base/UiCheckbox.vue";
export { default as UiSwitch } from "./components/base/UiSwitch.vue";
export { default as UiRadio } from "./components/base/UiRadio.vue";

export type { IconName, IconProps } from "./icons";
export { getIconFromName } from "./icons";

//Form
export { default as UiInput } from "./components/form/UiInput.vue";
export { default as UiSelect } from "./components/form/UiSelect.vue";
export { default as UiTextArea } from "./components/form/UiTextArea.vue";
//
// // Feedback
export { default as UiAlert } from "./components/feedback/UiAlert.vue";
export { default as UiToastViewport } from "./components/feedback/UiToastViewport.vue";
export { default as UiModal } from "./components/base/UiModal.vue";
export { default as UiConfirmDialog } from "./components/base/UiConfirmDialog.vue";
export { default as UiMessageDialog } from "./components/base/UiMessageDialog.vue";
export { default as UiConfirmDialogHost } from "./components/base/UiConfirmDialogHost.vue";

//Composables
export { useToast as useToast } from "./composables/useToast";
export { useConfirm as useConfirm } from "./composables/useConfirm";
//
// // Data display
export { default as UiTable } from "./components/data/UiTable.vue";
export { type UiTableColumn } from "./components/data/UiTable.vue";
export { default as UiBaseTable } from "./components/data-table/UiBaseTable.vue";
export { default as UiDataTable } from "./components/data-table/UiDataTable.vue";
export type { DataTableColumn, DataTableRowKey } from "./components/data-table/types";
export { useDataTable } from './composables/useDataTable.js'
export {
  type ColumnDef,
  type PaginationState,
  type SortingState,
  type ColumnFiltersState
} from "@tanstack/vue-table";

// Tabs
export { default as UiTabs } from './components/tabs/UiTabs.vue'
export { default as UiTabsList } from './components/tabs/UiTabsList.vue'
export { default as UiTabsTrigger } from './components/tabs/UiTabsTrigger.vue'
export { default as UiTabsContent } from './components/tabs/UiTabsContent.vue'
export type { TabsVariant, TabsSize } from './components/tabs/types'

//Dropdown
export { default as UiDropdown } from './components/dropdown/UiDropdown.vue'
export { default as UiDropdownTrigger } from './components/dropdown/UiDropdownTrigger.vue'
export { default as UiDropdownContent } from './components/dropdown/UiDropdownContent.vue'
export { default as UiDropdownItem } from './components/dropdown/UiDropdownItem.vue'
export { default as UiDropdownDivider } from './components/dropdown/UiDropdownDivider.vue'
export type {
  DropdownAlign,
  DropdownSide,
  DropdownItemTone,
} from './components/dropdown/types'
//
// // Layout
// export { default as UiDivider }  from './components/layout/UiDivider.vue'