import { FlashList, type ListRenderItem } from "@shopify/flash-list";
import { useCallback, useMemo, useState } from "react";
import {
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import BreedCard from "@/components/BreedList/BreedCard";
import BreedSectionHeader from "@/components/BreedList/BreedSectionHeader";
import FilterModal from "@/components/BreedList/FilterModal";
import GroupChipsRow from "@/components/BreedList/GroupChipsRow";
import SyncStatusBanner from "@/components/BreedList/SyncStatusBanner";
import ErrorBoundary from "@/components/Common/ErrorBoundary";
import StatusView from "@/components/Common/StatusView";
import Strings from "@/constants/strings";
import { useBreedListRows, type BreedListRow } from "@/hooks/useBreedListRows";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useTheme } from "@/hooks/use-theme";
import NavigationStrings from "@/navigation/NavigationStrings";
import type { BreedListScreenProps } from "@/navigation/types";
import { useBreedStore } from "@/store/useBreedStore";
import { commonStyles } from "@/styles/commonStyles";
import {
  contentMaxWidth,
  horizontalPadding,
  isSmallPhone,
  moderateScale,
  moderateScaleVertical,
  textScale,
} from "@/styles/responsiveSize";
import type { BreedFilters } from "@/types/breed";
import { countActiveFilters, DEFAULT_FILTERS } from "@/utils/breedFilters";

const SEARCH_DEBOUNCE_MS = 200;

const BreedListScreen = ({ navigation }: BreedListScreenProps) => {
  const theme = useTheme();

  // Store: sync status + actions
  const groupIds = useBreedStore((s) => s?.groupIds);
  const groupsById = useBreedStore((s) => s?.groupsById);
  const hydrated = useBreedStore((s) => s?.hydrated);
  const isSyncing = useBreedStore((s) => s?.isSyncing);
  const isOffline = useBreedStore((s) => s?.isOffline);
  const lastSyncedAt = useBreedStore((s) => s?.lastSyncedAt);
  const syncError = useBreedStore((s) => s?.syncError);
  const syncProgress = useBreedStore((s) => s?.syncProgress);
  const syncFromApi = useBreedStore((s) => s?.syncFromApi);

  // Local UI state
  const [search, setSearch] = useState(""); // Raw text in the search input
  const [filters, setFilters] = useState<BreedFilters>(DEFAULT_FILTERS); // Applied filters
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [manualRefreshing, setManualRefreshing] = useState(false); // Pull-to-refresh spinner

  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);
  const { rows, stickyHeaderIndices, shownCount, totalCount } =
    useBreedListRows(debouncedSearch, filters);

  const groups = useMemo(
    () => groupIds?.map((id) => groupsById[id]),
    [groupIds, groupsById],
  );
  const activeFilterCount = countActiveFilters(filters);
  const isInitialLoad = (!hydrated || isSyncing) && totalCount === 0;

  const handleRefresh = async () => {
    setManualRefreshing(true);
    await syncFromApi();
    setManualRefreshing(false);
  };

  const handleResetFilters = () => {
    setSearch("");
    setFilters(DEFAULT_FILTERS);
  };

  const toggleQuickGroup = (groupId: string) => {
    setFilters((prev) => ({
      ...prev,
      groupIds: prev?.groupIds?.includes(groupId)
        ? prev?.groupIds?.filter((id) => id !== groupId)
        : [...prev?.groupIds, groupId],
    }));
  };

  const handleOpenBreed = useCallback(
    (breedId: string) => {
      navigation.navigate(NavigationStrings.BREED_DETAILS, { id: breedId });
    },
    [navigation],
  );

  const renderRow: ListRenderItem<BreedListRow> = useCallback(
    ({ item }) =>
      item?.type === "header" ? (
        <BreedSectionHeader title={item?.title} count={item?.count} />
      ) : (
        <View style={styles.cardSpacing}>
          <BreedCard breed={item?.breed} onPress={handleOpenBreed} />
        </View>
      ),
    [handleOpenBreed],
  );

  const renderListArea = () => {
    if (isInitialLoad) {
      return <StatusView loading message={Strings.LOADING_BREEDS} />;
    }

    if (rows?.length === 0) {
      return (
        <StatusView
          title={Strings.NO_BREEDS_FOUND}
          actionTitle={Strings.RESET_FILTERS}
          onAction={handleResetFilters}
        />
      );
    }

    return (
      <FlashList
        data={rows}
        renderItem={renderRow}
        keyExtractor={(item) => item?.key}
        getItemType={(item) => item?.type} // headers and cards recycle separately
        stickyHeaderIndices={stickyHeaderIndices}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        keyboardDismissMode="on-drag"
        refreshControl={
          <RefreshControl
            refreshing={manualRefreshing}
            onRefresh={handleRefresh}
            tintColor={theme.primary}
          />
        }
      />
    );
  };

  return (
    <SafeAreaView
      style={[commonStyles.flex1, { backgroundColor: theme.background }]}
      edges={["top", "left", "right"]}
    >
      <View style={[commonStyles.pageContainer, styles.page]}>
        {/* Title + freshness */}
        <View style={styles.headerBlock}>
          <View style={styles.header}>
            <Text
              style={[styles.title, { color: theme.text }]}
              accessibilityRole="header"
            >
              {Strings.LIST_TITLE}
            </Text>
            <Text style={[styles.countText, { color: theme.textSecondary }]}>
              {Strings.showingCount(shownCount, totalCount)}
            </Text>
          </View>

          <SyncStatusBanner
            lastSyncedAt={lastSyncedAt}
            totalCount={totalCount}
            isSyncing={isSyncing}
            isOffline={isOffline}
            syncError={syncError}
            syncProgress={syncProgress}
            onRetry={syncFromApi}
          />
        </View>

        {/* Search + filter button */}
        <View style={styles.controlsRow}>
          <View
            style={[
              styles.searchBox,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder={Strings.SEARCH_PLACEHOLDER}
              placeholderTextColor={theme.textSecondary}
              style={[styles.searchInput, { color: theme.text }]}
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="search"
              accessibilityLabel="Search breeds"
            />
            {search?.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearch("")}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
              >
                <Text
                  style={[styles.clearText, { color: theme.textSecondary }]}
                >
                  ✕
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            onPress={() => setFilterModalVisible(true)}
            accessibilityRole="button"
            accessibilityLabel={`${Strings.FILTERS}, ${activeFilterCount} active`}
            style={[
              styles.filterButton,
              activeFilterCount > 0
                ? { backgroundColor: theme.primary, borderColor: theme.primary }
                : { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <Text
              style={[
                styles.filterButtonText,
                {
                  color: activeFilterCount > 0 ? theme.primaryText : theme.text,
                },
              ]}
            >
              {Strings.FILTERS}
              {activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
            </Text>
          </TouchableOpacity>
        </View>

        <GroupChipsRow
          groups={groups}
          selectedGroupIds={filters?.groupIds}
          onToggleGroup={toggleQuickGroup}
          onClearGroups={() => setFilters((prev) => ({ ...prev, groupIds: [] }))}
        />

        <ErrorBoundary title={Strings.LIST_ERROR_TITLE} onReset={handleRefresh}>
          {renderListArea()}
        </ErrorBoundary>
      </View>

      <FilterModal
        visible={filterModalVisible}
        groups={groups}
        initialFilters={filters}
        onApply={setFilters}
        onClose={() => setFilterModalVisible(false)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  page: {
    maxWidth: contentMaxWidth,
    paddingHorizontal: horizontalPadding,
  },
  headerBlock: {
    paddingTop: moderateScaleVertical(8),
    paddingBottom: moderateScaleVertical(10),
    gap: moderateScaleVertical(8),
  },
  header: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
  },
  title: {
    fontSize: textScale(isSmallPhone ? 20 : 24),
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  countText: {
    fontSize: textScale(12),
    fontWeight: "500",
  },
  controlsRow: {
    flexDirection: "row",
    gap: moderateScale(10),
    marginBottom: moderateScaleVertical(10),
  },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: moderateScale(12),
    paddingHorizontal: moderateScale(12),
    minHeight: moderateScaleVertical(44),
  },
  searchInput: {
    flex: 1,
    fontSize: textScale(14),
    paddingVertical: moderateScaleVertical(8),
  },
  clearText: {
    fontSize: textScale(14),
    fontWeight: "600",
    paddingLeft: moderateScale(8),
  },
  filterButton: {
    borderWidth: 1,
    borderRadius: moderateScale(12),
    paddingHorizontal: moderateScale(14),
    minHeight: moderateScaleVertical(44),
    justifyContent: "center",
    alignItems: "center",
  },
  filterButtonText: {
    fontSize: textScale(13),
    fontWeight: "700",
  },
  listContent: {
    paddingBottom: moderateScaleVertical(28),
  },
  cardSpacing: {
    paddingBottom: moderateScaleVertical(10),
  },
});

export default BreedListScreen;
