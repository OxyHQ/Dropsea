import NetInfo from '@react-native-community/netinfo';
import { focusManager, onlineManager, QueryClient } from '@tanstack/react-query';
import { AppState } from 'react-native';
import { BackendError } from '@/lib/backend-link';
import { dropseaBackend } from '@/lib/dropsea-api';

/** Whether a query failed because Dropsea's backend could not be reached. */
function isUnreachable(error: unknown): boolean {
  return error instanceof BackendError && error.reason === 'unreachable';
}

/**
 * Dropsea's React Query client, provided to the app by `QueryClientProvider` in
 * the root layout. A request to Dropsea's backend is never retried here: its
 * link (`lib/dropsea-api`) keeps the one schedule every request to it follows.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      networkMode: 'offlineFirst',
      staleTime: 60_000,
      retry: (failureCount, error) => !(error instanceof BackendError) && failureCount < 2,
    },
    mutations: { networkMode: 'offlineFirst' },
  },
});

// When the backend's link says to try again, what is on screen and failed for want of the backend
// loads again. A load already under way is joined, never cancelled for another.
dropseaBackend.onRetryDue(() => {
  queryClient
    .refetchQueries(
      { type: 'active', predicate: (query) => isUnreachable(query.state.error) },
      { cancelRefetch: false },
    )
    .catch((error: unknown) =>
      console.warn('Dropsea could not load again what failed for want of its backend', error),
    );
});

// What React Query treats as the window at the front and the network being up: the app's state
// (the page's visibility on the web) and the device's connectivity. A link that reports connected
// but explicitly unreachable (a captive portal) counts as offline. Each listener runs only while
// something subscribes to the client.
focusManager.setEventListener((setFocused) => {
  const subscription = AppState.addEventListener('change', (state) =>
    setFocused(state === 'active'),
  );
  return () => subscription.remove();
});
onlineManager.setEventListener((setOnline) =>
  NetInfo.addEventListener((state) =>
    setOnline(Boolean(state.isConnected && state.isInternetReachable !== false)),
  ),
);

// The window back at the front and the network coming back bring the backend's next try forward.
focusManager.subscribe((isFocused) => {
  if (isFocused) dropseaBackend.resume();
});
onlineManager.subscribe((isOnline) => {
  if (isOnline) dropseaBackend.resume();
});
