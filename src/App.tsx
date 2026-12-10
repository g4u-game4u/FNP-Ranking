import { useEffect } from 'react';
import { useDashboardSnapshot } from './hooks/useDashboardSnapshot';
import { useChickenRaceManager } from './hooks/useChickenRaceManager';
import { FloatingErrorDisplay } from './components/ErrorDisplay';
import { LoadingDisplay } from './components/LoadingDisplay';
import { ChallengeNotificationDisplay } from './components/ChallengeNotificationDisplay';
import { globalPreloadingService } from './services/preloadingService';
import { initializeAdaptivePreloading } from './utils/lazyLoading';
import { globalPerformanceMonitor } from './utils/performanceMonitor';
import { globalRaspberryPiOptimizationManager } from './utils/initializeRaspberryPiOptimizations';
import { ResponsiveWrapper } from './components/ResponsiveWrapper';
import { KioskModeProvider } from './components/KioskModeProvider';
import { RaceDashboard } from './race/RaceDashboard';
import { initializeSecurity } from './utils/securityInit';

function App() {
  // Initialize performance monitoring and preloading for Raspberry Pi optimization
  useEffect(() => {
    const initializeOptimizations = async () => {
      try {
        initializeSecurity();
        await globalRaspberryPiOptimizationManager.initialize();
        globalPerformanceMonitor.triggerOptimizations();
        initializeAdaptivePreloading();
        await globalPreloadingService.initialize();
        console.log('🚀 All optimizations initialized successfully');
      } catch (error) {
        console.warn('⚠️ Failed to initialize some optimizations:', error);
      }
    };

    initializeOptimizations();

    return () => {
      globalRaspberryPiOptimizationManager.destroy();
    };
  }, []);

  // Dashboard snapshot: used ONLY for daily sales data
  const { dailySales, error: snapshotError, lastUpdated: snapshotLastUpdated } =
    useDashboardSnapshot(60000);

  // Chicken race manager uses apiConfig to fetch monthly leaderboard via RPC
  const {
    players,
    currentLeaderboard,
    loading: raceLoading,
    lastUpdated: raceLastUpdated,
    retryFailedOperation,
    clearError,
    error: raceError,
  } = useChickenRaceManager({
    apiConfig: {
      url: import.meta.env.VITE_SUPABASE_URL,
      anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY,
    },
    autoRefreshConfig: { enabled: true, interval: 60000 },
  });

  const loading = raceLoading.leaderboards || raceLoading.currentLeaderboard;
  const lastUpdated = raceLastUpdated || snapshotLastUpdated;

  // Tela de carregamento enquanto a primeira consulta não termina
  if (loading && players.length === 0) {
    return (
      <KioskModeProvider enableAutoOptimization={true}>
        <ResponsiveWrapper enableAutoDetection={true}>
          <div className="fnp-app" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="fnp-card" style={{ padding: 32, maxWidth: 420 }}>
              <LoadingDisplay
                loading={{ leaderboards: true, currentLeaderboard: false, switchingLeaderboard: false }}
                variant="spinner"
                size="large"
              />
            </div>
          </div>
        </ResponsiveWrapper>
      </KioskModeProvider>
    );
  }

  return (
    <KioskModeProvider enableAutoOptimization={true}>
      <ResponsiveWrapper enableAutoDetection={true}>
        <RaceDashboard
          players={players}
          title={currentLeaderboard?.title || 'Ranking FNP'}
          dailyGoal={{
            current: dailySales.total,
            target: dailySales.target,
            goalMet: dailySales.goalMet,
          }}
          connected={!raceError}
          lastUpdated={lastUpdated}
        >
          {(snapshotError || raceError) && (
            <FloatingErrorDisplay
              error={raceError || { type: 'network', message: snapshotError || '', retryable: true, timestamp: Date.now() }}
              onRetry={retryFailedOperation}
              onDismiss={clearError}
            />
          )}

          {/* Notificações de desafios concluídos */}
          <ChallengeNotificationDisplay showConnectionStatus={false} showErrors={true} position="top-right" />
        </RaceDashboard>
      </ResponsiveWrapper>
    </KioskModeProvider>
  );
}

export default App;
