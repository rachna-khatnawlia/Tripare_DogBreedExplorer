import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { commonStyles } from '@/styles/commonStyles';
import { moderateScaleVertical } from '@/styles/responsiveSize';

interface SectionCardProps {
  title: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

// Bordered card with a heading — the building block of the details screen
const SectionCard = ({ title, children, style }: SectionCardProps) => {
  const theme = useTheme();

  return (
    <View
      style={[
        commonStyles.card,
        styles.card,
        { backgroundColor: theme.card, borderColor: theme.border },
        style,
      ]}>
      <Text style={[commonStyles.sectionHeading, { color: theme.text }]} accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    gap: moderateScaleVertical(10),
  },
});

export default SectionCard;
