import { Image } from 'expo-image';
import { useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
  type ListRenderItem,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import HighlightedText from '@/components/Common/HighlightedText';
import InfoRow from '@/components/Common/InfoRow';
import SectionCard from '@/components/Common/SectionCard';
import Strings from '@/constants/strings';
import { useTheme } from '@/hooks/use-theme';
import { commonStyles } from '@/styles/commonStyles';
import {
  contentMaxWidth,
  horizontalPadding,
  isTablet,
  moderateScale,
  moderateScaleVertical,
  textScale,
  width,
} from '@/styles/responsiveSize';
import type { BreedImageItem } from '@/types/breed';
import { getBreedImageUrl } from '@/utils/imageCache';

interface BreedGalleryProps {
  images: BreedImageItem[];
  breedName: string;
}

const SLIDE_WIDTH = Math.min(width, contentMaxWidth) - horizontalPadding * 2;
const IMAGE_HEIGHT = isTablet
  ? moderateScaleVertical(340)
  : Math.max(moderateScaleVertical(210), Math.round(SLIDE_WIDTH * 0.68));

// Swipeable gallery of images
const BreedGallery = ({ images, breedName }: BreedGalleryProps) => {
  const theme = useTheme();
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  const handleMomentumEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event?.nativeEvent?.contentOffset?.x;
    setActiveIndex(Math.round(offsetX / Math.max(1, SLIDE_WIDTH)));
  };

  if (images?.length === 0) {
    return (
      <View style={[commonStyles.card, styles.emptyCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
          {Strings.noGalleryImages(breedName)}
        </Text>
      </View>
    );
  }

  const renderSlide: ListRenderItem<BreedImageItem> = ({ item, index }) => {
    const imageUrl = getBreedImageUrl(item, 'large');
    const failed = failedIds[item?.id] === true;

    return (
      <View style={styles.slide}>
        <View style={[styles.imageFrame, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
          {imageUrl && !failed ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.image}
              contentFit="cover"
              cachePolicy="disk"
              transition={200}
              accessibilityLabel={`${breedName} photo ${index + 1} of ${images?.length}`}
              onError={() => setFailedIds((prev) => ({ ...prev, [item?.id]: true }))}
            />
          ) : (
            <View style={styles.fallbackBox}>
              <Text style={[styles.fallbackTitle, { color: theme.text }]}>{Strings.IMAGE_UNAVAILABLE}</Text>
            </View>
          )}
        </View>

        <SectionCard title={Strings.IMAGE_ATTRIBUTION} style={styles.attributionCard}>
          <InfoRow label={Strings.AUTHOR} value={item?.attribution?.author || Strings.UNKNOWN} />
          <InfoRow label={Strings.LICENSE} value={item?.attribution?.license || Strings.NOT_SPECIFIED} />
          <InfoRow label={Strings.SOURCE} value={item?.attribution?.source || Strings.DEFAULT_SOURCE} />
        </SectionCard>
      </View>
    );
  };

  return (
    <View style={styles.wrapper}>
      <View style={commonStyles.rowBetween}>
        <Text style={[commonStyles.sectionHeading, { color: theme.text }]} accessibilityRole="header">
          {Strings.PHOTO_GALLERY}
        </Text>
        <HighlightedText text={`${activeIndex + 1} / ${images?.length}`} rounded />
      </View>

      <FlatList
        data={images}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item?.id}
        renderItem={renderSlide}
        onMomentumScrollEnd={handleMomentumEnd}
        snapToInterval={SLIDE_WIDTH}
        decelerationRate="fast"
        getItemLayout={(_, index) => ({ length: SLIDE_WIDTH, offset: SLIDE_WIDTH * index, index })}
        initialNumToRender={2}
        windowSize={3}
      />

      {images?.length > 1 && (
        <View style={styles.dotsRow} importantForAccessibility="no-hide-descendants">
          {images?.map((img, index) => {
            const active = index === activeIndex;
            return (
              <View
                key={img?.id}
                style={[
                  styles.dot,
                  active ? styles.dotActive : null,
                  { backgroundColor: active ? theme.primary : theme.backgroundSelected },
                ]}
              />
            );
          })}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    gap: moderateScaleVertical(12),
  },
  slide: {
    width: SLIDE_WIDTH,
  },
  imageFrame: {
    height: IMAGE_HEIGHT,
    borderRadius: moderateScale(14),
    borderWidth: 1,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallbackBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: moderateScale(16),
  },
  fallbackTitle: {
    fontSize: textScale(14),
    fontWeight: '700',
  },
  attributionCard: {
    marginTop: moderateScaleVertical(12),
    gap: moderateScaleVertical(8),
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: moderateScale(6),
    marginTop: moderateScaleVertical(4),
  },
  dot: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
  },
  dotActive: {
    width: moderateScale(18),
  },
  emptyCard: {
    alignItems: 'center',
  },
  emptyText: {
    fontSize: textScale(13),
  },
});

export default BreedGallery;
