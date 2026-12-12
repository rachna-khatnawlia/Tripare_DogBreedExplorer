import { useState, type ReactNode } from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import ChipButton from "@/components/Common/ChipButton";
import SegmentedControl, {
  type SegmentOption,
} from "@/components/Common/SegmentedControl";
import Strings from "@/constants/strings";
import { useTheme } from "@/hooks/use-theme";
import { commonStyles } from "@/styles/commonStyles";
import {
  height,
  isTablet,
  moderateScale,
  moderateScaleVertical,
  textScale,
  width,
} from "@/styles/responsiveSize";
import type {
  BreedFilters,
  GroupItem,
  HypoallergenicOption,
} from "@/types/breed";
import {
  COAT_LENGTH_LABELS,
  COAT_LENGTHS,
  DEFAULT_FILTERS,
  SIZE_BAND_LABELS,
  SIZE_BANDS,
  TRAIT_THRESHOLD_FILTERS,
} from "@/utils/breedFilters";

interface FilterModalProps {
  visible: boolean;
  groups: GroupItem[];
  initialFilters: BreedFilters;
  onApply: (filters: BreedFilters) => void;
  onClose: () => void;
}

type FilterSheetProps = Omit<FilterModalProps, "visible">;

const HYPO_OPTIONS: SegmentOption<HypoallergenicOption>[] = [
  { value: "all", label: "Any" },
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

const THRESHOLD_OPTIONS: SegmentOption<number>[] = [
  { value: 0, label: "Any" },
  { value: 3, label: "3+" },
  { value: 4, label: "4+" },
  { value: 5, label: "5" },
];

// add if not there, remove if already there
function toggleValue<T>(list: T[], value: T): T[] {
  return list?.includes(value)
    ? list?.filter((item) => item !== value)
    : [...list, value];
}

const FilterModal = ({ visible, ...sheetProps }: FilterModalProps) => (
  <Modal
    visible={visible}
    transparent
    animationType={isTablet ? "fade" : "slide"}
    onRequestClose={sheetProps?.onClose}
  >
    {visible && <FilterSheet {...sheetProps} />}
  </Modal>
);

const FilterSheet = ({
  groups,
  initialFilters,
  onApply,
  onClose,
}: FilterSheetProps) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  // filters are applied only on Apply
  const [draft, setDraft] = useState<BreedFilters>(initialFilters);

  const updateDraft = (changes: Partial<BreedFilters>) =>
    setDraft((prev) => ({ ...prev, ...changes }));

  const handleApply = () => {
    onApply(draft);
    onClose();
  };

  const handleReset = () => {
    onApply(DEFAULT_FILTERS);
    onClose();
  };

  return (
    <View
      style={[
        styles.backdrop,
        isTablet ? styles.backdropCentered : styles.backdropBottom,
      ]}
    >
      <View
        accessibilityViewIsModal
        style={[
          styles.sheet,
          isTablet ? styles.sheetTablet : styles.sheetPhone,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
            paddingBottom: Math.max(insets?.bottom, moderateScaleVertical(16)),
          },
        ]}
      >
        <View
          style={[
            commonStyles.rowBetween,
            styles.header,
            { borderBottomColor: theme.border },
          ]}
        >
          <Text
            style={[styles.title, { color: theme.text }]}
            accessibilityRole="header"
          >
            {Strings.FILTER_TITLE}
          </Text>
          <TouchableOpacity
            onPress={onClose}
            hitSlop={8}
            accessibilityRole="button"
          >
            <Text style={[styles.closeText, { color: theme.textSecondary }]}>
              {Strings.CLOSE}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <FilterSection title={Strings.BREED_GROUP}>
            <View style={commonStyles.wrapRow}>
              {groups?.map((group) => (
                <ChipButton
                  key={group?.id}
                  label={group?.attributes?.name}
                  selected={draft?.groupIds?.includes(group?.id)}
                  onPress={() =>
                    updateDraft({
                      groupIds: toggleValue(draft?.groupIds, group?.id),
                    })
                  }
                />
              ))}
            </View>
          </FilterSection>

          <FilterSection title={Strings.SIZE_BAND}>
            <View style={commonStyles.wrapRow}>
              {SIZE_BANDS.map((size) => (
                <ChipButton
                  key={size}
                  label={SIZE_BAND_LABELS[size]}
                  selected={draft?.sizeBands?.includes(size)}
                  onPress={() =>
                    updateDraft({
                      sizeBands: toggleValue(draft?.sizeBands, size),
                    })
                  }
                />
              ))}
            </View>
          </FilterSection>

          <FilterSection title={Strings.COAT_LENGTH}>
            <View style={commonStyles.wrapRow}>
              {COAT_LENGTHS.map((coat) => (
                <ChipButton
                  key={coat}
                  label={COAT_LENGTH_LABELS[coat]}
                  selected={draft?.coatLengths?.includes(coat)}
                  onPress={() =>
                    updateDraft({
                      coatLengths: toggleValue(draft?.coatLengths, coat),
                    })
                  }
                />
              ))}
            </View>
          </FilterSection>

          <FilterSection title={Strings.HYPOALLERGENIC}>
            <SegmentedControl
              options={HYPO_OPTIONS}
              value={draft?.hypoallergenic}
              onChange={(value) => updateDraft({ hypoallergenic: value })}
              accessibilityLabel={Strings.HYPOALLERGENIC}
            />
          </FilterSection>

          <FilterSection title={Strings.MIN_TRAIT_SCORES}>
            {TRAIT_THRESHOLD_FILTERS.map(({ filterKey, label }) => (
              <View key={filterKey} style={styles.thresholdBlock}>
                <Text
                  style={[
                    styles.thresholdTitle,
                    { color: theme.textSecondary },
                  ]}
                >
                  {label}
                </Text>
                <SegmentedControl
                  options={THRESHOLD_OPTIONS}
                  value={draft[filterKey]}
                  onChange={(value) =>
                    setDraft((prev) => ({ ...prev, [filterKey]: value }))
                  }
                  accessibilityLabel={label}
                />
              </View>
            ))}
          </FilterSection>
        </ScrollView>

        <View style={[styles.footer, { borderTopColor: theme.border }]}>
          <TouchableOpacity
            onPress={handleReset}
            accessibilityRole="button"
            style={[
              styles.footerBtn,
              styles.resetBtn,
              { borderColor: theme.border },
            ]}
          >
            <Text style={[styles.resetText, { color: theme.text }]}>
              {Strings.RESET}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleApply}
            accessibilityRole="button"
            style={[
              styles.footerBtn,
              styles.applyBtn,
              { backgroundColor: theme.primary },
            ]}
          >
            <Text style={[styles.applyText, { color: theme.primaryText }]}>
              {Strings.APPLY_FILTERS}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const FilterSection = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => {
  const theme = useTheme();
  return (
    <View style={styles.section}>
      <Text
        style={[styles.sectionLabel, { color: theme.text }]}
        accessibilityRole="header"
      >
        {title}
      </Text>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
  },
  backdropBottom: {
    justifyContent: "flex-end",
    alignItems: "center",
  },
  backdropCentered: {
    justifyContent: "center",
    alignItems: "center",
    padding: moderateScale(24),
  },
  sheet: {
    width: "100%",
    maxHeight: height * 0.88,
    borderWidth: 1,
    overflow: "hidden",
  },
  sheetPhone: {
    maxWidth: width,
    borderTopLeftRadius: moderateScale(22),
    borderTopRightRadius: moderateScale(22),
  },
  sheetTablet: {
    maxWidth: moderateScale(560),
    borderRadius: moderateScale(20),
  },
  header: {
    paddingHorizontal: moderateScale(18),
    paddingVertical: moderateScaleVertical(14),
    borderBottomWidth: 1,
  },
  title: {
    fontSize: textScale(16),
    fontWeight: "700",
  },
  closeText: {
    fontSize: textScale(14),
    fontWeight: "600",
  },
  scroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  scrollContent: {
    paddingHorizontal: moderateScale(18),
    paddingVertical: moderateScaleVertical(18),
    gap: moderateScaleVertical(20),
  },
  section: {
    gap: moderateScaleVertical(10),
  },
  sectionLabel: {
    fontSize: textScale(14),
    fontWeight: "700",
  },
  thresholdBlock: {
    gap: moderateScaleVertical(6),
  },
  thresholdTitle: {
    fontSize: textScale(12),
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    gap: moderateScale(12),
    paddingHorizontal: moderateScale(18),
    paddingTop: moderateScaleVertical(12),
    borderTopWidth: 1,
  },
  footerBtn: {
    borderRadius: moderateScale(12),
    paddingVertical: moderateScaleVertical(12),
    alignItems: "center",
    justifyContent: "center",
  },
  resetBtn: {
    flex: 1,
    borderWidth: 1,
  },
  applyBtn: {
    flex: 2,
  },
  resetText: {
    fontSize: textScale(14),
    fontWeight: "600",
  },
  applyText: {
    fontSize: textScale(14),
    fontWeight: "700",
  },
});

export default FilterModal;
