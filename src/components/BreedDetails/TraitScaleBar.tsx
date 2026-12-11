import { StyleSheet, Text, View } from 'react-native';

import { TRAIT_MAX_SCORE } from '@/constants/traits';
import { useTheme } from '@/hooks/use-theme';
import { moderateScale, moderateScaleVertical, textScale } from '@/styles/responsiveSize';

interface TraitScaleBarProps {
  label: string;
  value: number | undefined; // undefined = the API has no score for this trait
  maxValue?: number;
  unitLabel?: string; // e.g. "min/day" — switches to a continuous bar
}

const SEGMENTS = Array.from({ length: TRAIT_MAX_SCORE }, (_, i) => i + 1);

// 1–5 scores render as 5 segments; unit values (minutes) render as a filled bar
const TraitScaleBar = ({ label, value, maxValue = TRAIT_MAX_SCORE, unitLabel }: TraitScaleBarProps) => {
  const theme = useTheme();

  const hasValue = typeof value === 'number';
  const safeValue = hasValue ? value : 0;
  const isSegmented = maxValue === TRAIT_MAX_SCORE && !unitLabel;
  const clamped = Math.max(0, Math.min(safeValue, maxValue));
  const fillPercent = Math.round((clamped / maxValue) * 100);

  const valueText = !hasValue
    ? 'N/A'
    : unitLabel
      ? `${safeValue} ${unitLabel}`
      : `${safeValue} / ${maxValue}`;

  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={hasValue ? { min: 0, max: maxValue, now: clamped, text: valueText } : { text: 'Not available' }}>
      <View style={styles.headerRow}>
        <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
        <Text style={[styles.valueText, { color: theme.textSecondary }]}>{valueText}</Text>
      </View>

      {isSegmented ? (
        <View style={styles.segmentRow}>
          {SEGMENTS.map((step) => (
            <View
              key={step}
              style={[
                styles.segment,
                { backgroundColor: step <= clamped ? theme.primary : theme.backgroundElement },
              ]}
            />
          ))}
        </View>
      ) : (
        <View style={[styles.track, { backgroundColor: theme.backgroundElement }]}>
          <View style={[styles.fill, { width: `${fillPercent}%`, backgroundColor: theme.primary }]} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: moderateScaleVertical(6),
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: textScale(13),
    fontWeight: '600',
  },
  valueText: {
    fontSize: textScale(12),
    fontWeight: '600',
  },
  segmentRow: {
    flexDirection: 'row',
    gap: moderateScale(6),
  },
  segment: {
    flex: 1,
    height: moderateScaleVertical(8),
    borderRadius: moderateScale(4),
  },
  track: {
    height: moderateScaleVertical(8),
    borderRadius: moderateScale(4),
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: moderateScale(4),
  },
});

export default TraitScaleBar;
