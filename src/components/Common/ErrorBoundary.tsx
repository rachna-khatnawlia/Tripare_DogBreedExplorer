import { Component, type ErrorInfo, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import PrimaryButton from '@/components/Common/PrimaryButton';
import Strings from '@/constants/strings';
import { useTheme } from '@/hooks/use-theme';
import { commonStyles } from '@/styles/commonStyles';
import { moderateScale, moderateScaleVertical, textScale } from '@/styles/responsiveSize';

interface ErrorBoundaryProps {
  children: ReactNode;
  title?: string;
  fallbackMessage?: string;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

interface ErrorFallbackProps {
  title: string;
  message: string;
  onRetry: () => void;
}

const ErrorFallback = ({ title, message, onRetry }: ErrorFallbackProps) => {
  const theme = useTheme();

  return (
    <View
      accessibilityRole="alert"
      style={[
        commonStyles.card,
        styles.container,
        { backgroundColor: theme.card, borderColor: theme.border },
      ]}>
      <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
      <Text style={[styles.message, { color: theme.textSecondary }]}>{message}</Text>
      <PrimaryButton title={Strings.TRY_AGAIN} onPress={onRetry} style={styles.button} />
    </View>
  );
};

// Error boundaries must be class components (React has no hook equivalent yet)
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (__DEV__) {
      console.error('ErrorBoundary caught:', error, info?.componentStack);
    }
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
    this.props.onReset?.();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <ErrorFallback
        title={this.props.title ?? Strings.GENERIC_ERROR_TITLE}
        message={this.props.fallbackMessage ?? (this.state.errorMessage || 'Please try again.')}
        onRetry={this.handleReset}
      />
    );
  }
}

const styles = StyleSheet.create({
  container: {
    marginVertical: moderateScaleVertical(16),
    alignItems: 'center',
    justifyContent: 'center',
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
    paddingHorizontal: moderateScale(8),
  },
  button: {
    marginTop: moderateScaleVertical(6),
  },
});

export default ErrorBoundary;
