import { staticFile } from "remotion";

/**
 * All replaceable artwork lives here.
 *
 * Drop your own files into public/assets/ and point these paths at them
 * (a .jpg/.png with the same basename works too, just change the extension).
 * See ASSETS.md for the exact sizes and what each one is used for.
 */
export const ASSETS = {
  /** The recurring subject: portrait used as wallpaper, badge and map pins. */
  portrait: staticFile("assets/portrait.svg"),
  /** The monument (Google Maps listing photo in the source). */
  monument: staticFile("assets/monument.svg"),
  /** Waterfall / gorge photo used inside the place cards and the newspaper. */
  waterfall: staticFile("assets/waterfall.svg"),
};
