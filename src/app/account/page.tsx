import { ChevronDown } from "lucide-react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import AccountSettings from "@/components/AccountSettings";
import LogOutButton from "@/components/LogOutButton";
import OrderLines from "@/components/OrderLines";
import { formatDate } from "@/lib/labels";
import { formatPrice } from "@/lib/pricing";
import { sayProblem } from "@/lib/words";
import { auth, currentUser, hasGoogle } from "@/server/auth";
import { shop } from "@/server/shop";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AccountPage({ searchParams }: Props) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const { error } = await searchParams;
  const [orders, accounts] = await Promise.all([
    (await shop()).ordersOf(user.id),
    (await auth()).api.listUserAccounts({ headers: await headers() }),
  ]);
  const ways = accounts.map(({ providerId }) => providerId);

  return (
    <div className="wrap min-h-[60vh] py-10">
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-3xl font-medium tracking-tight break-words">Hi, {user.name.split(" ")[0]}</h1>
            <p className="mt-1 break-all text-mute">{user.email}</p>
          </div>
          <LogOutButton />
        </div>
        {typeof error === "string" && (
          <p role="alert" className="mt-6 font-medium text-sale">
            {sayProblem(error)}
          </p>
        )}

        <section aria-labelledby="orders" className="mt-12">
          <h2 id="orders" className="text-xl font-medium">
            Your orders
          </h2>
          {orders.length === 0 ? (
            <div className="mt-4 bg-cloud px-6 py-10 text-center">
              <p className="text-mute">
                Nothing here yet. Orders you place while logged in show up here for 30 days.
              </p>
              <Link href="/products" className="btn btn-dark mt-5">
                Browse products
              </Link>
            </div>
          ) : (
            <ul className="mt-4 border-t border-line">
              {orders.map((order) => (
                <li key={order.number} className="border-b border-line">
                  <details className="group">
                    <summary className="flex list-none items-center gap-4 py-4">
                      <Image
                        src={order.lines[0].image}
                        alt=""
                        width={64}
                        height={80}
                        className="h-20 w-16 object-cover"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium">{formatDate(order.placedAt)}</span>
                        <span className="block text-mute">{order.number}</span>
                      </span>
                      <span className="font-medium">{formatPrice(order.totals.total)}</span>
                      <ChevronDown
                        className="size-5 shrink-0 transition-transform group-open:rotate-180"
                        aria-hidden
                      />
                    </summary>
                    <div className="pb-8">
                      <OrderLines order={order} />
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          )}
        </section>

        <AccountSettings
          name={user.name}
          hasPassword={ways.includes("credential")}
          google={ways.includes("google") ? "connected" : hasGoogle() ? "possible" : "off"}
        />
      </div>
    </div>
  );
}
