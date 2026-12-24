import { seasonNow } from "../season/season";
import "./sky.css";

/** The winter sky behind the site header and home hero. Rendered on the server, so it shows from the first paint. */
export function Sky() {
  return seasonNow() && <div className="sky" aria-hidden="true" />;
}
