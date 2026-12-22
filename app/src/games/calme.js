// Pas de secousses d'écran : réglage « Tremblements d'écran » coupé dans Paramètres, ou « moins d'animations » activé sur le téléphone
export const calme = () => { try { return localStorage.getItem('arc_noshake') === '1' || matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { return false; } };
