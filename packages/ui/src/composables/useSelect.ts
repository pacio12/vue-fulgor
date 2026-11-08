import { computed, ref, watch } from 'vue'

export type Primitive = string | number

export interface SelectOption {
    label: string
    value: Primitive
    disabled?: boolean
}

export interface SelectGroup {
    label: string
    options: SelectOption[]
}

export type InputOption = SelectOption | SelectGroup

function isGroup(item: InputOption): item is SelectGroup {
    return 'options' in item
}

export function useSelect(
    options: () => InputOption[],
    modelValue: () => Primitive | Primitive[] | null | undefined,
    multiple: () => boolean,
    searchable: () => boolean,
    remote: () => boolean = () => false,
) {
    const isOpen = ref(false)
    const highlightedIndex = ref(-1)
    const searchQuery = ref('')
    const selectedOptionCache = new Map<Primitive, SelectOption>()

    const normalizedGroups = computed(() => {
        const groups: SelectGroup[] = []
        const ungrouped: SelectOption[] = []

        for (const item of options()) {
            if (isGroup(item)) groups.push(item)
            else ungrouped.push(item)
        }

        if (ungrouped.length) {
            groups.unshift({
                label: '',
                options: ungrouped,
            })
        }

        return groups
    })

    const filteredGroups = computed(() => {
        // Remote mode: options are already filtered by the server, skip local filter
        if (remote()) return normalizedGroups.value

        const q = searchable() ? searchQuery.value.trim().toLowerCase() : ''
        if (!q) return normalizedGroups.value

        return normalizedGroups.value
            .map((group) => ({
                ...group,
                options: group.options.filter((option) =>
                    option.label.toLowerCase().includes(q)
                ),
            }))
            .filter((group) => group.options.length > 0)
    })

    const flatOptions = computed(() =>
        filteredGroups.value.flatMap((group) =>
            group.options.map((option) => ({
                ...option,
                groupLabel: group.label,
            }))
        )
    )

    const selectedValues = computed<Primitive[]>(() => {
        if (multiple()) return Array.isArray(modelValue()) ? modelValue() as Primitive[] : []
        return modelValue() != null ? [modelValue() as Primitive] : []
    })

    watch(
        [selectedValues, flatOptions],
        ([values, options]) => {
            const selected = new Set(values)
            for (const value of selectedOptionCache.keys()) {
                if (!selected.has(value)) selectedOptionCache.delete(value)
            }
            for (const option of options) {
                if (selected.has(option.value)) selectedOptionCache.set(option.value, option)
            }
        },
        { immediate: true },
    )

    const selectedOptions = computed(() =>
        selectedValues.value
            .map((value) =>
                flatOptions.value.find((option) => option.value === value)
                ?? selectedOptionCache.get(value),
            )
            .filter((option): option is SelectOption => option !== undefined),
    )

    function isSelected(value: Primitive) {
        return selectedValues.value.includes(value)
    }

    function firstEnabledIndex() {
        return flatOptions.value.findIndex((option) => !option.disabled)
    }

    function open() {
        isOpen.value = true
        highlightedIndex.value = firstEnabledIndex()
    }

    function close() {
        isOpen.value = false
        highlightedIndex.value = -1
        searchQuery.value = ''
    }

    function toggle() {
        if (isOpen.value) {
            close()
        } else {
            open()
        }
    }

    function moveHighlight(direction: 1 | -1) {
        const enabled = flatOptions.value
            .map((option, index) => ({ option, index }))
            .filter(({ option }) => !option.disabled)

        if (!enabled.length) return

        const current = enabled.findIndex(({ index }) => index === highlightedIndex.value)

        if (current === -1) {
            highlightedIndex.value = enabled[0].index
            return
        }

        const next = (current + direction + enabled.length) % enabled.length
        highlightedIndex.value = enabled[next].index
    }

    return {
        isOpen,
        highlightedIndex,
        searchQuery,
        normalizedGroups,
        filteredGroups,
        flatOptions,
        selectedValues,
        selectedOptions,
        isSelected,
        open,
        close,
        toggle,
        moveHighlight,
    }
}