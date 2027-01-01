/**
 * The list's column headers: a press sorts by that column, again reverses it.
 *
 * They are no stops of the keyboard's Tab, as Finder's column headers are not
 * in the window's key view loop: Tab goes from the items to the toolbar. A
 * pointer and a screen reader still press them (each is a button named by its
 * column and its order), and the keyboard sorts from View > Sort By.
 */
import { Button } from '@oxy.so/bloom/button';
import { RiArrowDownSLine, RiArrowUpSLine } from '@oxy.so/bloom/icons';
import { Text } from '@oxy.so/bloom/typography';
import { View } from 'react-native';
import { useLocale } from '@/hooks/use-locale';
import type { SortColumn, SortOrder } from '@/lib/sorting';

/** Which columns beside the name fit the width. */
export interface ListColumns {
  date: boolean;
  size: boolean;
  kind: boolean;
  tags: boolean;
}

/** Each column's width, shared by the header and the rows. */
export const COLUMN_WIDTHS = { date: 190, size: 90, kind: 140, origin: 160, tags: 140 };

export function ListHeader({
  order,
  onSort,
  columns,
  dateColumn,
  originColumn,
}: {
  order: SortOrder;
  onSort: (column: SortColumn) => void;
  columns: ListColumns;
  dateColumn: 'date' | 'deleted' | 'taken';
  originColumn: 'origin' | 'location' | null;
}) {
  const { strings } = useLocale();
  const header = (column: SortColumn, label: string, width: number | null) => {
    const isSorted = order.column === column;
    return (
      <View
        key={column}
        style={width === null ? undefined : { width }}
        className={width === null ? 'min-w-0 flex-1' : ''}
      >
        <Button
          size="xs"
          tone="neutral"
          appearance="plain"
          trailingIcon={
            isSorted
              ? order.direction === 'ascending'
                ? RiArrowUpSLine
                : RiArrowDownSLine
              : undefined
          }
          onPress={() => onSort(column)}
          accessibilityLabel={
            isSorted
              ? `${label}, ${order.direction === 'ascending' ? strings.ascending : strings.descending}`
              : label
          }
          testID={`column-${column}`}
          // A column header, said as one ("Name, ascending, column header"), as Finder's.
          accessibilityRole="columnheader"
          tabIndex={-1}
          style={{ alignSelf: 'flex-start' }}
        >
          {label}
        </Button>
      </View>
    );
  };
  return (
    <View className="mx-2.5 h-7 flex-row items-center border-b border-border px-2">
      {header('name', strings.columns.name, null)}
      {originColumn !== null ? (
        <Text
          variant="caption-1-medium"
          numberOfLines={1}
          role="columnheader"
          className="ps-2 text-text-secondary"
          style={{ width: COLUMN_WIDTHS.origin }}
        >
          {strings.columns[originColumn]}
        </Text>
      ) : null}
      {columns.date ? header('date', strings.columns[dateColumn], COLUMN_WIDTHS.date) : null}
      {columns.size ? header('size', strings.columns.size, COLUMN_WIDTHS.size) : null}
      {columns.kind ? header('kind', strings.columns.kind, COLUMN_WIDTHS.kind) : null}
      {columns.tags ? header('tags', strings.columns.tags, COLUMN_WIDTHS.tags) : null}
    </View>
  );
}
