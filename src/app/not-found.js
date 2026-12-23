// Next.js special file, picked up by name: any URL that matches no route (404.html on the static export).
import NotFoundScreen from "../components/NotFoundScreen/NotFoundScreen";

export const metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return <NotFoundScreen />;
}
