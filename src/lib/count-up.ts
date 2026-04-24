import CountUpImport, { type CountUpProps } from "react-countup"

// Vite 8 CJS default-interop workaround: the pre-bundled dep yields the module
// namespace here, not the component. Fall through to the raw import if a future
// Vite release ever fixes the unwrap.
const CountUp = ((CountUpImport as unknown as { default?: typeof CountUpImport }).default
  ?? CountUpImport) as typeof CountUpImport

export default CountUp
export type { CountUpProps }
