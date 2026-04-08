import { DataCenterScene } from '../scene/DataCenterScene';

export function SceneView() {
  return (
    <div className="absolute inset-0 top-12 bottom-20 left-0 right-0">
      <DataCenterScene />
    </div>
  );
}
