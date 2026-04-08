import { useStore } from './store';
import { TopNav } from './components/TopNav';
import { LeftSidebar } from './components/LeftSidebar';
import { RightPanel } from './components/RightPanel';
import { BottomTimeline } from './components/BottomTimeline';
import { SimulationProgress } from './components/SimulationProgress';
import { ValidationDialog } from './components/ValidationDialog';
import { SceneView } from './views/SceneView';
import { DashboardView } from './views/DashboardView';

export default function App() {
  const viewMode = useStore(s => s.viewMode);
  const simStatus = useStore(s => s.simStatus);
  const showValidationDialog = useStore(s => s.showValidationDialog);

  return (
    <div className="w-screen h-screen bg-navy overflow-hidden">
      <TopNav />
      {viewMode === '3d' ? <SceneView /> : <DashboardView />}
      <LeftSidebar />
      <RightPanel />
      <BottomTimeline />
      {simStatus === 'running' && <SimulationProgress />}
      {showValidationDialog && <ValidationDialog />}
    </div>
  );
}
