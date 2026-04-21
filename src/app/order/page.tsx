import { getMenu, getSite } from "@/lib/data";
import OrderClient from "./OrderClient";

export const revalidate = 30;
export const metadata = {
  title: "Order pickup",
  description:
    "Order Mutt's on 13th for pickup. Smashed burgers, hot dogs, shakes — hot & ready at the window.",
};

export default async function OrderPage() {
  const [site, menu] = await Promise.all([getSite(), getMenu()]);
  return <OrderClient site={site} menu={menu} />;
}
