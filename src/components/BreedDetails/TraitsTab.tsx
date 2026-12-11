import { StyleSheet, View } from 'react-native';

import TraitScaleBar from '@/components/BreedDetails/TraitScaleBar';
import HighlightedText from '@/components/Common/HighlightedText';
import SectionCard from '@/components/Common/SectionCard';
import Strings from '@/constants/strings';
import { EXERCISE_MAX_MINUTES, SCORE_TRAITS } from '@/constants/traits';
import { useTheme } from '@/hooks/use-theme';
import { commonStyles } from '@/styles/commonStyles';
import { moderateScaleVertical } from '@/styles/responsiveSize';
import type { BreedTraits } from '@/types/breed';

interface TraitsTabProps {
  traits: BreedTraits | undefined;
}

// Temperament tags + all 11 numeric traits as visual scales
const TraitsTab = ({ traits }: TraitsTabProps) => {
  const theme = useTheme();
  const temperament = traits?.temperament ?? [];

  return (
    <View style={styles.body}>
      {temperament?.length > 0 && (
        <SectionCard title={Strings.TEMPERAMENT}>
          <View style={commonStyles.wrapRow}>
            {temperament?.map((tag) => (
              <HighlightedText
                key={tag}
                text={tag}
                rounded
                backgroundColor={theme.primarySoft}
                textColor={theme.primary}
              />
            ))}
          </View>
        </SectionCard>
      )}

      <SectionCard title={Strings.DAILY_ACTIVITY}>
        <TraitScaleBar
          label="Exercise Needed"
          value={traits?.exercise_minutes}
          maxValue={EXERCISE_MAX_MINUTES}
          unitLabel="min/day"
        />
      </SectionCard>

      <SectionCard title={Strings.CARE_RATINGS}>
        <View style={styles.traitsList}>
          {SCORE_TRAITS.map(({ key, label }) => (
            <TraitScaleBar key={key} label={label} value={traits?.[key]} />
          ))}
        </View>
      </SectionCard>
    </View>
  );
};

const styles = StyleSheet.create({
  body: {
    gap: moderateScaleVertical(12),
  },
  traitsList: {
    gap: moderateScaleVertical(14),
  },
});

export default TraitsTab;
