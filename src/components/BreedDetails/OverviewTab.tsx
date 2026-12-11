import { StyleSheet, Text, View } from 'react-native';

import HighlightedText from '@/components/Common/HighlightedText';
import InfoRow from '@/components/Common/InfoRow';
import SectionCard from '@/components/Common/SectionCard';
import Strings from '@/constants/strings';
import { useTheme } from '@/hooks/use-theme';
import { commonStyles } from '@/styles/commonStyles';
import { isTablet, moderateScale, moderateScaleVertical, textScale } from '@/styles/responsiveSize';
import type { BreedAttributes, NumberRange } from '@/types/breed';

interface OverviewTabProps {
  attrs: BreedAttributes;
}

// "2–4 kg", or "Not specified" when the API has no range
const formatRange = (range: NumberRange | undefined, unit: string) =>
  range ? `${range?.min}–${range?.max} ${unit}` : Strings.NOT_SPECIFIED;

const OverviewTab = ({ attrs }: OverviewTabProps) => {
  const theme = useTheme();
  const otherNames = attrs?.other_names?.length ? attrs?.other_names?.join(', ') : Strings.NONE;
  const kennelClubs = attrs?.recognized_by ?? [];

  return (
    <View style={styles.body}>
      <SectionCard title={Strings.ABOUT}>
        <Text style={[styles.description, { color: theme.textSecondary }]}>
          {attrs?.description || Strings.NO_DESCRIPTION}
        </Text>
      </SectionCard>

      <View style={[styles.grid, isTablet && styles.gridTablet]}>
        <SectionCard title={Strings.SIZE_AND_LIFESPAN} style={isTablet && commonStyles.flex1}>
          <InfoRow label="Life Span" value={formatRange(attrs?.life, 'years')} />
          <InfoRow label="Male Weight" value={formatRange(attrs?.male_weight, 'kg')} />
          <InfoRow label="Female Weight" value={formatRange(attrs?.female_weight, 'kg')} />
          <InfoRow label="Male Height" value={formatRange(attrs?.male_height, 'cm')} />
          <InfoRow label="Female Height" value={formatRange(attrs?.female_height, 'cm')} />
        </SectionCard>

        <SectionCard title={Strings.ORIGIN_AND_NAMES} style={isTablet && commonStyles.flex1}>
          <InfoRow label="Country" value={attrs?.origin?.country || Strings.UNKNOWN} />
          <InfoRow label="Region" value={attrs?.origin?.region || Strings.UNKNOWN} />
          <InfoRow label="Era" value={attrs?.origin?.era || Strings.UNKNOWN} />
          <InfoRow label="Other Names" value={otherNames} />
        </SectionCard>
      </View>

      <SectionCard title={Strings.COAT_AND_CLUBS}>
        <InfoRow
          label="Coat"
          value={`${attrs?.coat?.length || Strings.UNKNOWN} • ${attrs?.coat?.type || Strings.UNKNOWN}`}
        />
        <InfoRow label="Colors" value={attrs?.coat?.colors?.join(', ') || Strings.VARIOUS} />

        {kennelClubs?.length > 0 && (
          <View style={styles.clubsBlock}>
            <Text style={[styles.clubsLabel, { color: theme.textSecondary }]}>
              {Strings.KENNEL_CLUBS}
            </Text>
            <View style={commonStyles.wrapRow}>
              {kennelClubs?.map((club) => (
                <HighlightedText key={club} text={club} rounded textColor={theme.text} />
              ))}
            </View>
          </View>
        )}
      </SectionCard>
    </View>
  );
};

const styles = StyleSheet.create({
  body: {
    gap: moderateScaleVertical(12),
  },
  grid: {
    gap: moderateScale(12),
  },
  gridTablet: {
    flexDirection: 'row',
  },
  description: {
    fontSize: textScale(13),
    lineHeight: moderateScaleVertical(20),
  },
  clubsBlock: {
    gap: moderateScaleVertical(8),
    marginTop: moderateScaleVertical(4),
  },
  clubsLabel: {
    fontSize: textScale(12),
    fontWeight: '500',
  },
});

export default OverviewTab;
