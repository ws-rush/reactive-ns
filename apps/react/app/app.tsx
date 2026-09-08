import { Home } from './screens/home';

/**
 * App root.
 * Renders the Home screen frame directly to match the single-page NativeFlix design.
 */
export function App() {
  return (
    <frame id="home">
      <Home frameId="home" />
    </frame>
  );
}

