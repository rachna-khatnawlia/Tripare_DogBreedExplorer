import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import PrimaryButton from '@/components/Common/PrimaryButton';
import { useTheme } from '@/hooks/use-theme';
import { moderateScale, moderateScaleVertical, textScale } from '@/styles/responsiveSize';

interface StatusViewProps {
  loading?: boolean; // show a spinner above the text
  title?: string;
  message?: string;
  actionTitle?: string;
  onAction?: () => void;
}

// Centered loading / empty / error state used by both screens
const StatusView = ({ loading, title, message, actionTitle, onAction }: StatusViewProps) => {
  const theme = useTheme();

  return (
    <View style={styles.container} accessibilityLiveRegion="polite">
      {loading && <ActivityIndicator size="large" color={theme.primary} />}
      {title ? <Text style={[styles.title, { color: theme.text }]}>{title}</Text> : null}
      {message ? (
        <Text style={[styles.message, { color: theme.textSecondary }]}>{message}</Text>
      ) : null}
      {actionTitle && onAction ? <PrimaryButton title={actionTitle} onPress={onAction} /> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: moderateScale(24),
    gap: moderateScaleVertical(10),
  },
  title: {
    fontSize: textScale(16),
    fontWeight: '700',
    textAlign: 'center',
  },
  message: {
    fontSize: textScale(13),
    textAlign: 'center',
  },
});

export default StatusView;
