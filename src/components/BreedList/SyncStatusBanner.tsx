import { Pressable, StyleSheet, Text, View } from 'react-native';

import Strings from '@/constants/strings';
import { useTheme } from '@/hooks/use-theme';
import type { SyncProgress } from '@/store/useBreedStore';
import { commonStyles } from '@/styles/commonStyles';
import { moderateScale, moderateScaleVertical, textScale } from '@/styles/responsiveSize';

interface SyncStatusBannerProps {
  lastSyncedAt: number | null;
  totalCount: number;
  isSyncing: boolean;
  isOffline: boolean;
  syncError: string | null;
  syncProgress: SyncProgress | null;
  onRetry: () => void;
}

// "Last synced 2 hours ago" style freshness label
function formatLastSynced(timestamp: number | null): string {
  if (!timestamp) return Strings.NOT_SYNCED;

  const diffMin = Math.floor(Math.max(0, Date.now() - timestamp) / 60_000);
  if (diffMin < 1) return 'Last synced just now';
  if (diffMin < 60) return `Last synced ${diffMin}m ago`;

  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `Last synced ${diffHr} ${diffHr === 1 ? 'hour' : 'hours'} ago`;

  return `Last synced ${Math.floor(diffHr / 24)}d ago`;
}

function getStatusText(props: SyncStatusBannerProps): string {
  const { isSyncing, syncProgress, lastSyncedAt, totalCount } = props;
  if (isSyncing && syncProgress) {
    return Strings.syncingPage(syncProgress?.loadedPages, syncProgress?.totalPages);
  }
  if (isSyncing) return Strings.SYNCING;
  return `${formatLastSynced(lastSyncedAt)} • ${totalCount} breeds`;
}

const SyncStatusBanner = (props: SyncStatusBannerProps) => {
  const { isSyncing, isOffline, syncError, onRetry } = props;
  const theme = useTheme();

  const showBanner = isOffline || Boolean(syncError);
  const isErrorBanner = !isOffline && Boolean(syncError);
  const bannerColor = isErrorBanner ? theme.error : theme.warning;
  const dotColor = isOffline ? theme.warning : isSyncing ? theme.primary : theme.success;

  return (
    <View style={styles.wrapper}>
      <View style={[commonStyles.rowCenter, styles.freshnessRow]}>
        <View style={[styles.dot, { backgroundColor: dotColor }]} />
        <Text
          style={[styles.freshnessText, { color: theme.textSecondary }]}
          accessibilityLiveRegion="polite">
          {getStatusText(props)}
        </Text>
      </View>

      {showBanner && (
        <View
          accessibilityRole="alert"
          style={[
            commonStyles.rowBetween,
            styles.banner,
            {
              backgroundColor: isErrorBanner ? theme.errorBg : theme.warningBg,
              borderColor: bannerColor,
            },
          ]}>
          <Text style={[styles.bannerText, { color: bannerColor }]}>
            {isOffline ? Strings.OFFLINE_BANNER : syncError}
          </Text>

          {!isOffline && !isSyncing && (
            <Pressable
              onPress={onRetry}
              accessibilityRole="button"
              accessibilityLabel="Retry sync"
              hitSlop={8}
              style={[styles.retryButton, { borderColor: bannerColor }]}>
              <Text style={[styles.retryText, { color: bannerColor }]}>{Strings.RETRY}</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    gap: moderateScaleVertical(8),
  },
  freshnessRow: {
    gap: moderateScale(6),
  },
  dot: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
  },
  freshnessText: {
    fontSize: textScale(11),
    fontWeight: '500',
  },
  banner: {
    gap: moderateScale(10),
    borderWidth: 1,
    borderRadius: moderateScale(10),
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScaleVertical(8),
  },
  bannerText: {
    flex: 1,
    fontSize: textScale(11),
    fontWeight: '600',
    lineHeight: moderateScaleVertical(16),
  },
  retryButton: {
    borderWidth: 1,
    borderRadius: moderateScale(6),
    paddingHorizontal: moderateScale(10),
    paddingVertical: moderateScaleVertical(4),
  },
  retryText: {
    fontSize: textScale(11),
    fontWeight: '700',
  },
});

export default SyncStatusBanner;
