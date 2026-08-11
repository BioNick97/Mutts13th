import { getMenu, getSite } from "@/lib/data";
import { isOnlineOrderingAvailable } from "@/lib/ordering";
import { redirect } from "next/navigation";
import OrderClient from "./OrderClient";

export const revalidate = 30;
export const metadata = {
  title: "Order pickup",
  description:
    "Order Mutt's on 13th for pickup when online ordering is available.",
};

export default async function OrderPage() {
  const [site, menu] = await Promise.all([getSite(), getMenu()]);
  if (!isOnlineOrderingAvailable(menu)) redirect("/menu");
  return <OrderClient site={site} menu={menu} />;
}
