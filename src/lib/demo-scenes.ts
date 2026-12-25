/** The scenes of the Desktop demo this site is built with (scripts/demo-scenes.mjs). */
declare const __DESKTOP_SCENES__: readonly string[];

/** Whether that demo has a scene. Without it the site offers neither the scene nor a film played on it. */
export const hasScene = (scene: string): boolean => __DESKTOP_SCENES__.includes(scene);
