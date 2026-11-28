/// <reference types="vite/client" />

/** Build-time settings. Every VITE_ value is public: it ships in the bundle. */
interface ImportMetaEnv {
  /** Google web OAuth client ID; online sign-in is disabled without it. */
  readonly VITE_GOOGLE_CLIENT_ID?: string;
}
