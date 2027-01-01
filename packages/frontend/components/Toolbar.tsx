/**
 * The pane's toolbar, Finder's: the sidebar's toggle, back and forward in one
 * island, the place's name, then the view and the search. It is Bloom's
 * `PageHeader` in the pane's `Screen`: where the platform has windows it is
 * the window's toolbar row, centred on the window's controls, a press on it
 * that no control takes moves the window, and with the sidebar hidden it
 * keeps the controls' room itself.
 */
import { AppShellMenuButton, useAppShell } from '@oxy.so/bloom/app-shell';
import { Button } from '@oxy.so/bloom/button';
import {
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiInformationLine,
  RiLayoutGridLine,
  RiListView,
  RiPriceTag3Line,
  RiSearchLine,
  RiSideBarLine,
  RiUploadCloud2Line,
} from '@oxy.so/bloom/icons';
import { PageHeader } from '@oxy.so/bloom/page-header';
import type { PlatformSearchToken } from '@oxy.so/bloom/platform-surface';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import type { ViewMode } from '@/components/BrowserProvider';
import { SearchField } from '@/components/SearchField';
import { useLocale } from '@/hooks/use-locale';

export function Toolbar({
  title,
  placeName,
  viewMode,
  onViewMode,
  search,
  onSearch,
  searchTokens,
  onSearchTokens,
  canGoBack,
  canGoForward,
  onBack,
  onForward,
  isPreviewShown,
  onPreviewShown,
  onUpload,
  onTags,
  findRequest,
}: {
  title: string;
  /** The place shown, which the search looks in: the title, but in the file chooser, whose title is its own. */
  placeName: string;
  viewMode: ViewMode;
  onViewMode: (mode: ViewMode) => void;
  search: string;
  onSearch: (text: string) => void;
  /** The search's filters as tokens, where the platform searches for Dropsea; null where it filters words alone. */
  searchTokens: readonly PlatformSearchToken[] | null;
  onSearchTokens: (tokens: readonly PlatformSearchToken[]) => void;
  canGoBack: boolean;
  canGoForward: boolean;
  onBack: () => void;
  onForward: () => void;
  isPreviewShown: boolean;
  onPreviewShown: (isShown: boolean) => void;
  /** Uploading what the person picks, where that is how files reach Oxy Files here. */
  onUpload: (() => void) | null;
  /** The Tags button, Finder's: the selection's tags (null where nothing selected takes tags). */
  onTags: (() => void) | null;
  /** Rises at each Edit › Find…: the search field opens, if it is a button, and takes the keyboard. */
  findRequest: number;
}) {
  const { strings } = useLocale();
  const { navigationDock } = useAppShell();
  // A narrow toolbar keeps the search as its button, Finder's, until it is
  // pressed or holds text.
  const [isSearchOpen, setSearchOpen] = useState(false);
  // Edit › Find… opens it: as its button pressed in a narrow toolbar, and the field focused.
  const handledFind = useRef(findRequest);
  useEffect(() => {
    if (findRequest === handledFind.current) return;
    handledFind.current = findRequest;
    setSearchOpen(true);
  }, [findRequest]);
  return (
    <PageHeader
      testID="toolbar"
      onBack={null}
      scrim="none"
      leading={
        <>
          {/* The drawer's button on a phone; nothing while the sidebar is in the window. */}
          <AppShellMenuButton />
          <Button.Group accessibilityLabel={strings.appName}>
            {navigationDock.available ? (
              <Button
                iconOnly
                leadingIcon={RiSideBarLine}
                accessibilityLabel={
                  navigationDock.hidden ? strings.menus.showSidebar : strings.menus.hideSidebar
                }
                onPress={navigationDock.toggleHidden}
                testID="sidebar-toggle"
              />
            ) : null}
            <Button
              iconOnly
              leadingIcon={RiArrowLeftSLine}
              accessibilityLabel={strings.back}
              disabled={!canGoBack}
              onPress={onBack}
              testID="back"
            />
            <Button
              iconOnly
              leadingIcon={RiArrowRightSLine}
              accessibilityLabel={strings.forward}
              disabled={!canGoForward}
              onPress={onForward}
              testID="forward"
            />
          </Button.Group>
        </>
      }
      title={title}
      actions={({ compact }) => (
        <>
          {onUpload ? (
            <Button.Group accessibilityLabel={strings.menus.uploadFiles}>
              <Button
                iconOnly
                leadingIcon={RiUploadCloud2Line}
                accessibilityLabel={strings.menus.uploadFiles}
                onPress={onUpload}
                testID="upload"
              />
            </Button.Group>
          ) : null}
          <Button.Group accessibilityLabel={strings.tags.button}>
            <Button
              iconOnly
              leadingIcon={RiPriceTag3Line}
              accessibilityLabel={strings.tags.button}
              disabled={onTags === null}
              onPress={() => onTags?.()}
              testID="tags-button"
            />
          </Button.Group>
          <Button.Group accessibilityLabel={strings.view}>
            <Button
              iconOnly
              leadingIcon={RiLayoutGridLine}
              accessibilityLabel={strings.asIcons}
              pressed={viewMode === 'icons'}
              onPress={() => onViewMode('icons')}
              testID="view-icons"
            />
            <Button
              iconOnly
              leadingIcon={RiListView}
              accessibilityLabel={strings.asList}
              pressed={viewMode === 'list'}
              onPress={() => onViewMode('list')}
              testID="view-list"
            />
            <Button
              iconOnly
              leadingIcon={RiInformationLine}
              accessibilityLabel={
                isPreviewShown ? strings.menus.hidePreview : strings.menus.showPreview
              }
              pressed={isPreviewShown}
              onPress={() => onPreviewShown(!isPreviewShown)}
              testID="preview-toggle"
            />
          </Button.Group>
          {compact && !isSearchOpen && search === '' && (searchTokens ?? []).length === 0 ? (
            <Button.Group accessibilityLabel={strings.search}>
              <Button
                iconOnly
                leadingIcon={RiSearchLine}
                accessibilityLabel={strings.search}
                onPress={() => setSearchOpen(true)}
                testID="search-button"
              />
            </Button.Group>
          ) : (
            // The field widens while it holds tokens, so the words keep their room beside them.
            <View
              className={
                compact ? 'w-40' : searchTokens && searchTokens.length > 0 ? 'w-72' : 'w-52'
              }
            >
              <SearchField
                value={search}
                onValueChange={onSearch}
                tokens={searchTokens}
                onTokensChange={onSearchTokens}
                onBlur={() => setSearchOpen(false)}
                isAutoFocused={compact && isSearchOpen}
                focusRequest={findRequest}
                placeholder={compact ? strings.search : strings.searchIn(placeName)}
              />
            </View>
          )}
        </>
      )}
    />
  );
}
