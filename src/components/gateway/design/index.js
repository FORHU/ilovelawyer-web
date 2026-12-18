import { createRuntime } from "./runtime";
import { startHero } from "./hero";
import { startIntoPhone } from "./into-phone";
import { startProducts } from "./products";
import { startOffscreenPause } from "./offscreen";
import { startStepper } from "./stepper";
import { startTerminal } from "./terminal";

/** Starts the page's scroll, typing and mini-app effects inside `root` (the .gw element). `t`
 * translates the strings the scripts write themselves. Returns a function that undoes it all. */
export function startDesign(root, t) {
  const rt = createRuntime(root, t);
  startHero(rt);
  startIntoPhone(rt);
  startProducts(rt);
  startTerminal(rt);
  startStepper(rt);
  startOffscreenPause(rt);
  return () => rt.stop();
}
