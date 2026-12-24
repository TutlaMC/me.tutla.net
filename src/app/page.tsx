import Realm from "@/ui/Realm";
import { getStats } from "@/lib/stats";

export default async function Page() {
  return <><Realm stats={await getStats()} /><noscript><p className="noscript">The map needs JavaScript. <a href="/scroll">Read the scroll</a> instead: it has everything.</p></noscript></>;
}
