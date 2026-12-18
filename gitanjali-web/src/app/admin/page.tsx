import View from "./view";

// Admin pages render only after the sign-in check, so they opt out of instant-navigation validation.
export const instant = false;

export default function Page() {
  return <View />;
}
