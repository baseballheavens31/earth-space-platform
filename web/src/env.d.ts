/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the USGS earthquake service. Defaults to the real service. Override only for testing. */
  readonly VITE_USGS_BASE?: string;
  readonly VITE_SWPC_BASE?: string;
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_CLIMATE_BASE?: string;
  readonly VITE_HANS_BASE?: string;
  readonly VITE_COOPS_BASE?: string;
  readonly VITE_NWS_BASE?: string;
  readonly VITE_NWPS_BASE?: string;
  readonly VITE_GIBS_BASE?: string;
  readonly VITE_GBIF_BASE?: string;
  readonly VITE_SPC_BASE?: string;
  readonly VITE_EPIC_BASE?: string;
  readonly VITE_SWPC_IMAGES_BASE?: string;
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string;
  /** MapLibre style URL for the basemap. */
  readonly VITE_BASEMAP_STYLE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
