// Public client config. The anon key is safe to ship; RLS protects the data.
export const environment = {
  supabaseUrl: 'https://dnljgkwekdlrmdzvazkn.supabase.co',
  supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRubGpna3dla2Rscm1kenZhemtuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2MDc0MzgsImV4cCI6MjExMjE4MzQzOH0.rAxSnrQiuB4rT9DSShCsRuimmrwIY0LXtNb3MxoUCY0',
  /** Root domain whose subdomains map to lab slugs: srisai.spreadapps.in -> srisai */
  baseDomain: 'spreadapps.in',
  /** Where the super admin console lives. Switch to 'ailab.spreadapps.in' once that domain is on the Netlify site. */
  platformHost: 'ailab.spreadapps.in',
  /** Subdomains that belong to the platform, never to a lab */
  reservedSubdomains: ['www', 'app', 'admin', 'lab', 'labs', 'ailab', 'ai-lab', 'circles', 'api', 'tools', 'kit', 'mail'],
  /** Lab used when ?lab= is not given on netlify.app / localhost previews (null = Spread Apps landing) */
  demoTenant: null as string | null,
  /** Feature switches. googleSignIn: patient accounts + Google login buttons (on hold — set true once Google OAuth is set up). */
  features: { googleSignIn: false },
  brand: {
    name: 'Spread Apps',
    product: 'AI-Lab',
    logo: '/brand/spreadapps-icon.png',
    supportEmail: 'support@spreadapps.in',
    website: 'https://spreadapps.in',
  },
};
