/** package.json version, injected by Vite. */
declare const __APP_VERSION__: string;

interface ImportMetaEnv {
  /** The online versus server's address (0.66.0), e.g. https://chess-rpg-versus.example.workers.dev. Unset: no online play. */
  readonly VITE_VERSUS_SERVER?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
