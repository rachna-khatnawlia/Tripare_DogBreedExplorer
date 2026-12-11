import { memo } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { moderateScale, moderateScaleVertical, textScale } from '@/styles/responsiveSize';

interface ChipButtonProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  // 'solid' fills with the primary color when selected (quick group chips),
  // 'soft' uses a tinted background (filter modal chips).
  variant?: 'solid' | 'soft';
}

// Toggleable pill used for every multi-select choice in the app
const ChipButton = ({ label, selected, onPress, variant = 'soft' }: ChipButtonProps) => {
  const theme = useTheme();

  const selectedBg = variant === 'solid' ? theme.primary : theme.primarySoft;
  const selectedText = variant === 'solid' ? theme.primaryText : theme.primary;
  const idleBg = variant === 'solid' ? theme.card : theme.backgroundElement;

  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? selectedBg : idleBg,
          borderColor: selected ? theme.primary : theme.border,
        },
      ]}>
      <Text style={[styles.chipText, { color: selected ? selectedText : theme.text }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chip: {
    borderWidth: 1,
    borderRadius: moderateScale(999),
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScaleVertical(7),
  },
  chipText: {
    fontSize: textScale(12),
    fontWeight: '600',
  },
});

export default memo(ChipButton);
