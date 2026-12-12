//import liraries
import type { ReactNode } from 'react';
import { ErrorBoundary as ReactErrorBoundary } from 'react-error-boundary';

import StatusView from '@/components/Common/StatusView';
import Strings from '@/constants/strings';

// Define interface
interface ErrorBoundaryProps {
  children: ReactNode;
  title?: string;
  fallbackMessage?: string;
  onReset?: () => void;
}

// create a component
const ErrorBoundary = ({
  children,
  title = Strings.GENERIC_ERROR_TITLE,
  fallbackMessage,
  onReset,
}: ErrorBoundaryProps) => {
  return (
    <ReactErrorBoundary
      onReset={onReset}
      fallbackRender={({ error, resetErrorBoundary }) => (
        <StatusView
          title={title}
          message={fallbackMessage ?? (error instanceof Error ? error?.message : undefined)}
          actionTitle={Strings.TRY_AGAIN}
          onAction={resetErrorBoundary}
        />
      )}>
      {children}
    </ReactErrorBoundary>
  );
};

//make this component available to the app
export default ErrorBoundary;
