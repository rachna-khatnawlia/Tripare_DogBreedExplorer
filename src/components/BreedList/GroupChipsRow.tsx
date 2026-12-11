import { ScrollView, StyleSheet } from 'react-native';

import ChipButton from '@/components/Common/ChipButton';
import Strings from '@/constants/strings';
import { moderateScale, moderateScaleVertical } from '@/styles/responsiveSize';
import type { GroupItem } from '@/types/breed';

interface GroupChipsRowProps {
  groups: GroupItem[];
  selectedGroupIds: string[];
  onToggleGroup: (groupId: string) => void;
  onClearGroups: () => void;
}

// Horizontal quick filter: "All" plus one chip per breed group
const GroupChipsRow = ({
  groups,
  selectedGroupIds,
  onToggleGroup,
  onClearGroups,
}: GroupChipsRowProps) => {
  if (groups?.length === 0) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.row}>
      <ChipButton
        label={Strings.ALL}
        variant="solid"
        selected={selectedGroupIds?.length === 0}
        onPress={onClearGroups}
      />
      {groups?.map((group) => (
        <ChipButton
          key={group?.id}
          label={group?.attributes?.name}
          variant="solid"
          selected={selectedGroupIds?.includes(group?.id)}
          onPress={() => onToggleGroup(group?.id)}
        />
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 0,
    flexShrink: 0,
    minHeight: moderateScaleVertical(38),
    marginBottom: moderateScaleVertical(10),
  },
  row: {
    alignItems: 'center',
    gap: moderateScale(8),
  },
});

export default GroupChipsRow;
