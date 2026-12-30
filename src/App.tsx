/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GameXShell } from '@/src/app/GameXShell';
import { GameXProvider } from '@/src/context/GameXContext';

export default function App() {
  return (
    <GameXProvider>
      <GameXShell />
    </GameXProvider>
  );
}
