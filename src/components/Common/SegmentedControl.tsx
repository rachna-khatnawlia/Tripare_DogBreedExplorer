import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { moderateScale, moderateScaleVertical, textScale } from '@/styles/responsiveSize';

export interface SegmentOption<T extends string | number> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string | number> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel?: string;
}

// Single-select row of equal-width buttons (e.g. Any / Yes / No)
const SegmentedControl = <T extends string | number>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: SegmentedControlProps<T>) => {
  const theme = useTheme();

  return (
    <View style={styles.group} accessibilityRole="radiogroup" accessibilityLabel={accessibilityLabel}>
      {options?.map((option) => {
        const selected = option?.value === value;
        return (
          <TouchableOpacity
            key={String(option?.value)}
            onPress={() => onChange(option?.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={accessibilityLabel ? `${accessibilityLabel}: ${option?.label}` : option?.label}
            style={[
              styles.button,
              { backgroundColor: selected ? theme.primary : theme.backgroundElement },
            ]}>
            <Text style={[styles.text, { color: selected ? theme.primaryText : theme.text }]}>
              {option?.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    gap: moderateScale(8),
  },
  button: {
    flex: 1,
    borderRadius: moderateScale(10),
    paddingVertical: moderateScaleVertical(9),
    alignItems: 'center',
  },
  text: {
    fontSize: textScale(12),
    fontWeight: '700',
  },
});

export default SegmentedControl;
