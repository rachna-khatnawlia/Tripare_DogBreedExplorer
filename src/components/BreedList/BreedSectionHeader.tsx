import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import HighlightedText from '@/components/Common/HighlightedText';
import { useTheme } from '@/hooks/use-theme';
import { commonStyles } from '@/styles/commonStyles';
import { moderateScaleVertical, textScale } from '@/styles/responsiveSize';

interface BreedSectionHeaderProps {
  title: string;
  count: number;
}

// Sticky breed-group heading with the number of breeds in it
const BreedSectionHeader = ({ title, count }: BreedSectionHeaderProps) => {
  const theme = useTheme();

  return (
    <View
      accessibilityRole="header"
      accessibilityLabel={`${title}, ${count} breeds`}
      style={[
        commonStyles.rowBetween,
        styles.header,
        { backgroundColor: theme.background, borderBottomColor: theme.border },
      ]}>
      <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
      <HighlightedText text={count} rounded backgroundColor={theme.backgroundElement} />
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingVertical: moderateScaleVertical(8),
    marginBottom: moderateScaleVertical(8),
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: {
    fontSize: textScale(14),
    fontWeight: '700',
  },
});

export default memo(BreedSectionHeader);
