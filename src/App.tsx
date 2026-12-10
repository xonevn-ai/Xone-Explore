import { XoneWorld, XoneWorldErrorBoundary } from './xone-world';

export default function App() {
  return (
    <XoneWorldErrorBoundary>
      <XoneWorld />
    </XoneWorldErrorBoundary>
  );
}
