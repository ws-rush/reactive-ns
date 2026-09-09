import { NativeScriptRouterProvider } from './lib/router';
import { router } from './router';

export function App() {
  return <NativeScriptRouterProvider router={router} />;
}

