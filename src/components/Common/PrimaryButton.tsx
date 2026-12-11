import { Pressable, Text, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { commonStyles } from '@/styles/commonStyles';

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}

const PrimaryButton = ({ title, onPress, style }: PrimaryButtonProps) => {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={[commonStyles.primaryButton, { backgroundColor: theme.primary }, style]}>
      <Text style={[commonStyles.primaryButtonText, { color: theme.primaryText }]}>{title}</Text>
    </Pressable>
  );
};

export default PrimaryButton;
