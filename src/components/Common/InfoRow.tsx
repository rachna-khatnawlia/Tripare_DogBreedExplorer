import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { moderateScale, textScale } from '@/styles/responsiveSize';

interface InfoRowProps {
  label: string;
  value: string;
}

// "Label ........ value" row, read by screen readers as one sentence
const InfoRow = ({ label, value }: InfoRowProps) => {
  const theme = useTheme();

  return (
    <View style={styles.row} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text>
      <Text style={[styles.value, { color: theme.text }]}>{value}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: moderateScale(16),
  },
  label: {
    fontSize: textScale(12),
    fontWeight: '500',
  },
  value: {
    fontSize: textScale(12),
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
});

export default InfoRow;
