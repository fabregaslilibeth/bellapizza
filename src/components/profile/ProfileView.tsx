"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { FiCheck, FiLogOut } from "react-icons/fi";
import AddAddressModal from "@/components/AddAddressModal";
import AddPaymentMethodModal from "@/components/AddPaymentMethodModal";
import { EASE, Field, Switch } from "./ui";
import type { DeliveryAddress, Details, PaymentMethod, Preferences, Profile } from "./types";
import s from "./profile.module.css";

// Six tabs, six slices: the pizza in the header turns one slice per tab.
const TABS = [
  { id: "profile", name: "Details", title: "Your details", blurb: "We use these for deliveries and birthday treats." },
  { id: "preferences", name: "Preferences", title: "What we send you", blurb: "Turn off anything you don’t want to hear about." },
  { id: "payment", name: "Payment", title: "Payment methods", blurb: "Your default is picked for you at checkout." },
  { id: "addresses", name: "Addresses", title: "Delivery addresses", blurb: "Where should we bring the pizza?" },
  { id: "orders", name: "Orders", title: "Your orders", blurb: "Follow what’s in the oven, or look back at past orders." },
  { id: "favorites", name: "Favorites", title: "Favorites", blurb: "The ones you keep coming back to." },
] as const;

type TabId = (typeof TABS)[number]["id"];

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const two = (n: number) => String(n).padStart(2, "0");

type Notice = { text: string; bad?: boolean; key: number };

export type ProfileViewProps = {
  /** null while the profile loads */
  profile: Profile | null;
  isAdmin: boolean;
  orders: ReactNode;
  onSignOut: () => Promise<void>;
  onSaveDetails: (d: Details) => Promise<void>;
  onSavePreferences: (p: Preferences) => Promise<void>;
  onAddAddress: (a: Omit<DeliveryAddress, "id">) => Promise<void>;
  onRemoveAddress: (id: string) => Promise<void>;
  onDefaultAddress: (id: string) => Promise<void>;
  onAddPayment: (m: Omit<PaymentMethod, "id">) => Promise<void>;
  onRemovePayment: (id: string) => Promise<void>;
  onDefaultPayment: (id: string) => Promise<void>;
};

export default function ProfileView(props: ProfileViewProps) {
  const { profile, isAdmin, orders, onSignOut } = props;
  const [tab, setTab] = useState<TabId>("profile");
  // Unsaved edits. null means "same as what's saved".
  const [details, setDetails] = useState<Details | null>(null);
  const [preferences, setPreferences] = useState<Preferences | null>(null);
  const [busy, setBusy] = useState(false);
  const [dialog, setDialog] = useState<"address" | "payment" | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const tabRow = useRef<HTMLElement>(null);

  useEffect(() => {
    const saved = TABS.find((t) => t.id === localStorage.getItem("activeTab"));
    if (saved) setTab(saved.id);
  }, []);

  useEffect(() => {
    // On narrow screens the row scrolls sideways; keep the open tab in view.
    const row = tabRow.current;
    const active = row?.querySelector<HTMLElement>("[aria-current]");
    if (row && active) {
      row.scrollTo({ left: active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2, behavior: "smooth" });
    }
  }, [tab]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), notice.bad ? 6000 : 2600);
    return () => clearTimeout(t);
  }, [notice]);

  const open = (id: TabId) => {
    setTab(id);
    localStorage.setItem("activeTab", id);
  };

  const run = useCallback(async (work: () => Promise<void>, done: string, failed: string) => {
    setBusy(true);
    try {
      await work();
      setNotice({ text: done, key: Date.now() });
    } catch (error) {
      console.error(failed, error);
      setNotice({ text: failed, bad: true, key: Date.now() });
    } finally {
      setBusy(false);
    }
  }, []);

  const index = TABS.findIndex((t) => t.id === tab);
  const current = TABS[index];
  const d = details ?? profile?.details;
  const p = preferences ?? profile?.preferences;
  const dirty =
    (tab === "profile" && details && !same(details, profile?.details)) ||
    (tab === "preferences" && preferences && !same(preferences, profile?.preferences));

  const save = () =>
    tab === "profile"
      ? run(
          async () => {
            await props.onSaveDetails(details!);
            setDetails(null);
          },
          "Details saved",
          "We couldn’t save your details. Try again.",
        )
      : run(
          async () => {
            await props.onSavePreferences(preferences!);
            setPreferences(null);
          },
          "Preferences saved",
          "We couldn’t save your preferences. Try again.",
        );

  const discard = () => (tab === "profile" ? setDetails(null) : setPreferences(null));

  const name = profile?.details.firstName.trim();
  // Lets the heading shrink so a long name is never split across lines.
  const longestWord = Math.max(7, ...(name ?? "").split(/\s+/).map((w) => w.length));

  return (
    <MotionConfig reducedMotion="user">
      <div className={s.page}>
        <div className={s.band}>
          <div className={s.pizza} aria-hidden style={{ rotate: `${index * 60}deg` }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized cutouts, no optimiser needed */}
            <img src="/halves/20984.webp" alt="" width={640} height={1280} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/halves/16448.webp" alt="" width={640} height={1280} />
          </div>
          <div className={s.wrap}>
            <div className={s.hello}>
              <h1 style={{ "--longest": longestWord } as CSSProperties}>{name ? `Hi, ${name}` : "Your profile"}</h1>
              <p>
                {profile?.email}
                {isAdmin && <span className={s.admin}>Admin</span>}
              </p>
              <button
                type="button"
                className={s.signOut}
                onClick={() => run(onSignOut, "Signed out", "We couldn’t sign you out. Try again.")}
              >
                Sign out <FiLogOut aria-hidden />
              </button>
            </div>
            <nav ref={tabRow} className={s.tabs} aria-label="Profile">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => open(t.id)}
                  aria-current={t.id === tab ? "page" : undefined}
                >
                  {t.id === tab && (
                    <motion.i layoutId="profile-tab" transition={{ duration: 0.4, ease: EASE }} aria-hidden />
                  )}
                  <span>{t.name}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        <main className={s.wrap}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={profile ? tab : "loading"}
              className={s.panel}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: EASE }}
            >
              <header>
                <h2>{current.title}</h2>
                <p>{current.blurb}</p>
                {profile && tab === "payment" && (
                  <button type="button" className={s.primary} onClick={() => setDialog("payment")}>
                    Add payment method
                  </button>
                )}
                {profile && tab === "addresses" && (
                  <button type="button" className={s.primary} onClick={() => setDialog("address")}>
                    Add address
                  </button>
                )}
              </header>

              <div>
                {!profile || !d || !p ? (
                  <div className={s.skeleton} role="status" aria-label="Loading your profile">
                    <i />
                    <i />
                    <i />
                  </div>
                ) : tab === "profile" ? (
                  <DetailsForm email={profile.email} value={d} onChange={setDetails} />
                ) : tab === "preferences" ? (
                  <div className={s.rows}>
                    <Switch
                      label="Deals and promos"
                      hint="Special offers by email and SMS"
                      checked={p.emailUpdates}
                      onChange={(v) => setPreferences({ ...p, emailUpdates: v })}
                    />
                    <Switch
                      label="News and coupons"
                      hint="New pizzas, updates and exclusive coupons by email"
                      checked={p.pizzaHutNews}
                      onChange={(v) => setPreferences({ ...p, pizzaHutNews: v })}
                    />
                    <Switch
                      label="Emails with pictures"
                      hint="Turn off to get plain text emails"
                      checked={p.htmlEmail}
                      onChange={(v) => setPreferences({ ...p, htmlEmail: v })}
                    />
                  </div>
                ) : tab === "payment" ? (
                  <Saved
                    items={profile.paymentMethods.map((m) => ({
                      id: m.id,
                      isDefault: m.isDefault,
                      title: m.type === "card" ? `${m.brand ?? "Card"} ending ${m.last4 ?? "····"}` : "PayPal",
                      lines: m.type === "card" ? [] : [m.email ?? ""],
                    }))}
                    empty="No payment methods yet. Add one to check out faster."
                    busy={busy}
                    onDefault={(id) => run(() => props.onDefaultPayment(id), "Default updated", "We couldn’t change your default. Try again.")}
                    onRemove={(id) => run(() => props.onRemovePayment(id), "Payment method removed", "We couldn’t remove it. Try again.")}
                  />
                ) : tab === "addresses" ? (
                  <Saved
                    items={profile.deliveryAddresses.map((a) => ({
                      id: a.id,
                      isDefault: a.isDefault,
                      title: a.name,
                      lines: [a.address, `${a.city}, ${a.province} ${a.zipCode}`, a.phone],
                    }))}
                    empty="No addresses yet. Add one so we know where to deliver."
                    busy={busy}
                    onDefault={(id) => run(() => props.onDefaultAddress(id), "Default updated", "We couldn’t change your default. Try again.")}
                    onRemove={(id) => run(() => props.onRemoveAddress(id), "Address removed", "We couldn’t remove it. Try again.")}
                  />
                ) : tab === "orders" ? (
                  orders
                ) : (
                  <div className={s.empty}>
                    <p>No favorites yet. Pizzas you favorite will show up here.</p>
                    <Link href="/pizza" className={s.primary}>
                      Browse pizzas
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </main>

        {/* One slot at the bottom: unsaved changes, or what just happened */}
        <div className={s.dock} aria-live="polite">
          <AnimatePresence mode="popLayout">
            {dirty ? (
              <motion.div key="save" className={s.saveBar} {...rise}>
                <span>Unsaved changes</span>
                <button type="button" className={s.quiet} onClick={discard} disabled={busy}>
                  Discard
                </button>
                <button type="button" className={s.primary} onClick={save} disabled={busy}>
                  {busy ? "Saving" : "Save changes"}
                </button>
              </motion.div>
            ) : null}
            {notice && (!dirty || notice.bad) ? (
              <motion.p key={notice.key} className={s.notice} data-bad={notice.bad} {...rise}>
                {!notice.bad && <FiCheck aria-hidden />}
                {notice.text}
              </motion.p>
            ) : null}
          </AnimatePresence>
        </div>

        <AddAddressModal
          isOpen={dialog === "address"}
          onClose={() => setDialog(null)}
          onSave={async (a) => {
            await props.onAddAddress(a);
            setNotice({ text: "Address added", key: Date.now() });
          }}
          existingAddresses={profile?.deliveryAddresses ?? []}
        />
        <AddPaymentMethodModal
          isOpen={dialog === "payment"}
          onClose={() => setDialog(null)}
          onSave={async (m) => {
            await props.onAddPayment(m);
            setNotice({ text: "Payment method added", key: Date.now() });
          }}
          existingPaymentMethods={profile?.paymentMethods ?? []}
        />
      </div>
    </MotionConfig>
  );
}

const rise = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 12 },
  transition: { duration: 0.28, ease: EASE },
};

function DetailsForm({ email, value, onChange }: { email: string; value: Details; onChange: (d: Details) => void }) {
  const year = new Date().getFullYear();
  const birthday = (part: keyof Details["birthday"]) => ({
    value: value.birthday[part],
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) =>
      onChange({ ...value, birthday: { ...value.birthday, [part]: e.target.value } }),
  });
  return (
    <div className={s.form}>
      <Field
        label="First name"
        autoComplete="given-name"
        value={value.firstName}
        onChange={(e) => onChange({ ...value, firstName: e.target.value })}
      />
      <Field
        label="Last name"
        autoComplete="family-name"
        value={value.lastName}
        onChange={(e) => onChange({ ...value, lastName: e.target.value })}
      />
      <Field
        label="Phone number"
        type="tel"
        autoComplete="tel"
        placeholder="+63 912 345 6789"
        value={value.phone}
        onChange={(e) => onChange({ ...value, phone: e.target.value })}
      />
      <Field label="Email" type="email" value={email} readOnly hint="This is your login, so it can’t be changed." />
      <fieldset className={s.birthday}>
        <legend>Birthday</legend>
        <select aria-label="Day" {...birthday("day")}>
          <option value="">Day</option>
          {Array.from({ length: 31 }, (_, i) => (
            <option key={i} value={two(i + 1)}>
              {i + 1}
            </option>
          ))}
        </select>
        <select aria-label="Month" {...birthday("month")}>
          <option value="">Month</option>
          {MONTHS.map((m, i) => (
            <option key={m} value={two(i + 1)}>
              {m}
            </option>
          ))}
        </select>
        <select aria-label="Year" {...birthday("year")}>
          <option value="">Year</option>
          {Array.from({ length: 100 }, (_, i) => (
            <option key={i} value={String(year - i)}>
              {year - i}
            </option>
          ))}
        </select>
      </fieldset>
    </div>
  );
}

type SavedItem = { id: string; title: string; lines: string[]; isDefault: boolean };

/** Saved addresses or payment methods. Removing asks once, in place. */
function Saved({
  items,
  empty,
  busy,
  onDefault,
  onRemove,
}: {
  items: SavedItem[];
  empty: string;
  busy: boolean;
  onDefault: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const [asking, setAsking] = useState<string | null>(null);
  if (items.length === 0) {
    return (
      <div className={s.empty}>
        <p>{empty}</p>
      </div>
    );
  }
  return (
    <ul className={s.saved}>
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <motion.li
            key={item.id}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <div>
              <div className={s.savedText}>
                <h3>
                  {item.title}
                  {item.isDefault && <span className={s.default}>Default</span>}
                </h3>
                {item.lines.filter(Boolean).map((l) => (
                  <p key={l}>{l}</p>
                ))}
              </div>
              <div className={s.savedActions}>
                {asking === item.id ? (
                  <>
                    <button type="button" className={s.quiet} onClick={() => setAsking(null)}>
                      Keep
                    </button>
                    <button type="button" className={s.danger} disabled={busy} onClick={() => onRemove(item.id)}>
                      Remove for good
                    </button>
                  </>
                ) : (
                  <>
                    {!item.isDefault && (
                      <button type="button" className={s.quiet} disabled={busy} onClick={() => onDefault(item.id)}>
                        Make default
                      </button>
                    )}
                    <button
                      type="button"
                      className={s.quiet}
                      onClick={() => setAsking(item.id)}
                      aria-label={`Remove ${item.title}`}
                    >
                      Remove
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
