import { memo } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { moderateScale, moderateScaleVertical, textScale } from '@/styles/responsiveSize';

interface HighlightedTextProps {
  text: string | number;
  backgroundColor?: string; // defaults to the grey badge shade
  textColor?: string; // defaults to the secondary (grey) text color
  rounded?: boolean; // fully rounded pill (tags, counters) instead of a small badge
  style?: StyleProp<ViewStyle>;
}

// Small colored label: "Hypo", "Large", "12–15 yrs", temperament tags, counters
const HighlightedText = ({
  text,
  backgroundColor,
  textColor,
  rounded = false,
  style,
}: HighlightedTextProps) => {
  const theme = useTheme();

  return (
    <View
      style={[
        rounded ? styles.pill : styles.badge,
        { backgroundColor: backgroundColor ?? theme.badgeBg },
        style,
      ]}>
      <Text
        style={[
          rounded ? styles.pillText : styles.badgeText,
          { color: textColor ?? theme.textSecondary },
        ]}>
        {text}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: moderateScale(6),
    paddingHorizontal: moderateScale(8),
    paddingVertical: moderateScaleVertical(3),
  },
  badgeText: {
    fontSize: textScale(10),
    fontWeight: '600',
  },
  pill: {
    borderRadius: moderateScale(999),
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScaleVertical(6),
  },
  pillText: {
    fontSize: textScale(11),
    fontWeight: '600',
  },
});

export default memo(HighlightedText);
