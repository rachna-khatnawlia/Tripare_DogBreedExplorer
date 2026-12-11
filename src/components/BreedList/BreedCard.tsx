import { useRecyclingState } from "@shopify/flash-list";
import { Image } from "expo-image";
import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import HighlightedText from "@/components/Common/HighlightedText";
import { useTheme } from "@/hooks/use-theme";
import { commonStyles } from "@/styles/commonStyles";
import {
  isSmallPhone,
  isTablet,
  moderateScale,
  moderateScaleVertical,
  textScale,
} from "@/styles/responsiveSize";
import type { BreedItem } from "@/types/breed";
import { getSizeBand } from "@/utils/breedFilters";
import { getBreedImageUrl } from "@/utils/imageCache";

interface BreedCardProps {
  breed: BreedItem;
  onPress: (breedId: string) => void;
}

const THUMBNAIL_SIZE = moderateScale(isSmallPhone ? 62 : isTablet ? 84 : 72);

const capitalize = (text: string) => text?.charAt(0)?.toUpperCase() + text?.slice(1);

// One row of the breed list. Kept light: only the thumb image and a few chips.
const BreedCard = ({ breed, onPress }: BreedCardProps) => {
  const theme = useTheme();
  // FlashList reuses row views; reset the "image failed" flag when the row shows another breed.
  const [imageFailed, setImageFailed] = useRecyclingState(false, [breed?.id]);

  const attrs = breed?.attributes;
  const thumbUrl = getBreedImageUrl(attrs?.images?.[0], "thumb");
  const sizeBand = getSizeBand(breed);
  const subtitle =
    attrs?.other_names && attrs?.other_names?.length > 0
      ? attrs?.other_names?.join(", ")
      : attrs?.origin?.country || "Dog Breed";

  const chips = [
    sizeBand ? capitalize(sizeBand) : null,
    attrs?.coat?.length ? `${attrs?.coat?.length} coat` : null,
    attrs?.life ? `${attrs?.life?.min}–${attrs?.life?.max} yrs` : null,
  ].filter((chip): chip is string => chip !== null);

  const accessibilityLabel = [
    attrs?.name,
    attrs?.hypoallergenic ? "hypoallergenic" : null,
    ...chips,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <Pressable
      onPress={() => onPress(breed?.id)}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint="Opens breed details"
      style={({ pressed }) => [
        commonStyles.rowCenter,
        styles.card,
        {
          backgroundColor: theme.card,
          borderColor: theme.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View
        style={[styles.imageBox, { backgroundColor: theme.backgroundElement }]}
      >
        {thumbUrl && !imageFailed ? (
          <Image
            source={{ uri: thumbUrl }}
            style={styles.image}
            contentFit="contain"
            cachePolicy="disk"
            transition={150}
            recyclingKey={breed?.id}
            onError={() => setImageFailed(true)}
          />
        ) : (
          <Text style={[styles.fallbackLetter, { color: theme.textSecondary }]}>
            {attrs?.name?.slice(0, 2)?.toUpperCase()}
          </Text>
        )}
      </View>

      <View style={commonStyles.flex1}>
        <View style={[commonStyles.rowCenter, styles.titleRow]}>
          <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
            {attrs?.name}
          </Text>
          {attrs?.hypoallergenic && (
            <HighlightedText
              text="Hypo"
              backgroundColor={theme.successBg}
              textColor={theme.success}
            />
          )}
        </View>

        <Text
          style={[styles.subtitle, { color: theme.textSecondary }]}
          numberOfLines={1}
        >
          {subtitle}
        </Text>

        <View style={styles.metaRow}>
          {chips?.map((chip) => (
            <HighlightedText key={chip} text={chip} />
          ))}
        </View>
      </View>

      <Text style={[styles.chevron, { color: theme.textSecondary }]}>›</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScaleVertical(12),
    borderRadius: moderateScale(14),
    borderWidth: 1,
    gap: moderateScale(12),
  },
  imageBox: {
    width: THUMBNAIL_SIZE,
    height: THUMBNAIL_SIZE,
    borderRadius: moderateScale(10),
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  fallbackLetter: {
    fontSize: textScale(16),
    fontWeight: "700",
  },
  titleRow: {
    gap: moderateScale(8),
    marginBottom: moderateScaleVertical(4),
  },
  name: {
    flexShrink: 1,
    fontSize: textScale(15),
    fontWeight: "700",
  },
  subtitle: {
    fontSize: textScale(12),
    marginBottom: moderateScaleVertical(4),
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: moderateScale(6),
    marginTop: moderateScaleVertical(2),
  },
  chevron: {
    fontSize: textScale(20),
    fontWeight: "500",
    paddingLeft: moderateScale(4),
  },
});

export default memo(BreedCard);
