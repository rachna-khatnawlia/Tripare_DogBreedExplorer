import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import HighlightedText from '@/components/Common/HighlightedText';
import { useTheme } from '@/hooks/use-theme';
import { commonStyles } from '@/styles/commonStyles';
import {
  isSmallPhone,
  isTablet,
  moderateScale,
  moderateScaleVertical,
  textScale,
} from '@/styles/responsiveSize';
import type { BreedAttributes } from '@/types/breed';
import { getBreedImageUrl } from '@/utils/imageCache';

interface BreedHeroProps {
  attrs: BreedAttributes;
}

const HERO_HEIGHT = moderateScaleVertical(isTablet ? 200 : isSmallPhone ? 190 : 220);

// Header card: medium-size photo, badges, name and life span
const BreedHero = ({ attrs }: BreedHeroProps) => {
  const theme = useTheme();
  const [imageFailed, setImageFailed] = useState(false);
  const heroUrl = getBreedImageUrl(attrs?.images?.[0], 'medium');

  return (
    <View
      style={[
        styles.card,
        isTablet && styles.cardTablet,
        { backgroundColor: theme.card, borderColor: theme.border },
      ]}>
      <View
        style={[styles.imageWrap, isTablet && styles.imageWrapTablet, { backgroundColor: theme.backgroundElement }]}>
        {heroUrl && !imageFailed ? (
          <Image
            source={{ uri: heroUrl }}
            style={styles.image}
            contentFit="contain"
            cachePolicy="disk"
            transition={200}
            accessibilityLabel={`Photo of ${attrs?.name}`}
            onError={() => setImageFailed(true)}
          />
        ) : (
          <Text style={[styles.fallback, { color: theme.textSecondary }]}>
            {attrs?.name?.slice(0, 2)?.toUpperCase()}
          </Text>
        )}
      </View>

      <View style={styles.info}>
        <View style={commonStyles.wrapRow}>
          {attrs?.coat?.length ? (
            <HighlightedText text={`${attrs?.coat?.length} coat`} />
          ) : null}
          {attrs?.hypoallergenic ? (
            <HighlightedText
              text="Hypoallergenic"
              backgroundColor={theme.successBg}
              textColor={theme.success}
            />
          ) : null}
        </View>

        <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">
          {attrs?.name}
        </Text>

        {attrs?.life ? (
          <Text style={[styles.meta, { color: theme.textSecondary }]}>
            Life span {attrs?.life?.min}–{attrs?.life?.max} yrs
          </Text>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: moderateScale(16),
    overflow: 'hidden',
  },
  cardTablet: {
    flexDirection: 'row',
  },
  imageWrap: {
    width: '100%',
    height: HERO_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageWrapTablet: {
    width: moderateScale(240),
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallback: {
    fontSize: textScale(28),
    fontWeight: '800',
  },
  info: {
    flex: 1,
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScaleVertical(16),
    gap: moderateScaleVertical(8),
    justifyContent: 'center',
  },
  title: {
    fontSize: textScale(20),
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  meta: {
    fontSize: textScale(12),
    fontWeight: '500',
  },
});

export default BreedHero;
