import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { moderateScale, moderateScaleVertical, textScale } from '@/styles/responsiveSize';

export type DetailTab = 'overview' | 'traits' | 'gallery';

export const DETAIL_TABS: { key: DetailTab; label: string }[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'traits', label: 'Traits' },
  { key: 'gallery', label: 'Gallery' },
];

interface DetailTabBarProps {
  activeTab: DetailTab;
  onChange: (tab: DetailTab) => void;
}

// Segmented Overview | Traits | Gallery switcher
const DetailTabBar = ({ activeTab, onChange }: DetailTabBarProps) => {
  const theme = useTheme();

  return (
    <View
      accessibilityRole="tablist"
      style={[styles.bar, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
      {DETAIL_TABS.map((tab) => {
        const active = activeTab === tab?.key;
        return (
          <Pressable
            key={tab?.key}
            onPress={() => onChange(tab?.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={tab?.label}
            style={[
              styles.button,
              active && { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 },
            ]}>
            <Text style={[styles.label, { color: active ? theme.primary : theme.textSecondary }]}>
              {tab?.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderRadius: moderateScale(12),
    borderWidth: 1,
    padding: moderateScale(4),
    gap: moderateScale(4),
  },
  button: {
    flex: 1,
    borderRadius: moderateScale(9),
    paddingVertical: moderateScaleVertical(9),
    alignItems: 'center',
  },
  label: {
    fontSize: textScale(13),
    fontWeight: '700',
  },
});

export default DetailTabBar;
