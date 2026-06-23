import { Redirect } from "expo-router";

// Entry point — start at sign in.
export default function Index() {
  return <Redirect href="/sign-in" />;
}
