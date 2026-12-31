"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { checkIfUserIsAdmin, createOrUpdateUser, getCurrentUser, signOut } from "@/lib/auth";
import {
  addDeliveryAddress,
  addPaymentMethod,
  deleteDeliveryAddress,
  deletePaymentMethod,
  getUserProfile,
  setDefaultAddress,
  setDefaultPaymentMethod,
  updateUserPreferences,
  updateUserProfile,
} from "@/lib/userProfile";
import OrderTracking from "@/components/OrderTracking";
import ProfileView from "@/components/profile/ProfileView";
import type { Preferences, Profile } from "@/components/profile/types";
import s from "@/components/profile/profile.module.css";

const DEFAULT_PREFERENCES: Preferences = {
  emailUpdates: true,
  smsUpdates: false,
  htmlEmail: true,
  pizzaHutNews: true,
};

/** Only what the person edited, so a save never overwrites stored data that failed to load. */
function changed<T extends object>(before: T | undefined, after: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(after).filter(([key, value]) => {
      return JSON.stringify(value) !== JSON.stringify(before?.[key as keyof T]);
    }),
  ) as Partial<T>;
}

function requireUser() {
  const user = getCurrentUser();
  if (!user) throw new Error("User not authenticated");
  return user;
}

export default function ProfilePage() {
  const { isLoggedIn, authLoading } = useCart();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) return;
    const user = getCurrentUser();
    if (!user) return;
    let live = true;

    const [first = "", ...rest] = (user.displayName ?? "").split(" ");
    const basics: Profile = {
      email: user.email ?? "",
      details: { firstName: first, lastName: rest.join(" "), phone: "", birthday: { day: "", month: "", year: "" } },
      preferences: DEFAULT_PREFERENCES,
      paymentMethods: [],
      deliveryAddresses: [],
    };

    checkIfUserIsAdmin(user).then((admin) => live && setIsAdmin(admin));

    getUserProfile(user.uid)
      .catch(async (error) => {
        if (!(error instanceof Error) || error.message !== "User not found") throw error;
        // Signed in, but no saved record yet: create it.
        await createOrUpdateUser(user, { firstName: first, lastName: rest.join(" ") });
        return getUserProfile(user.uid);
      })
      .then((data) => {
        if (!live) return;
        setProfile({
          email: basics.email,
          details: {
            firstName: data.firstName || basics.details.firstName,
            lastName: data.lastName || basics.details.lastName,
            phone: data.phone,
            birthday: { ...basics.details.birthday, ...data.birthday },
          },
          preferences: { ...DEFAULT_PREFERENCES, ...data.preferences },
          paymentMethods: data.paymentMethods,
          deliveryAddresses: data.deliveryAddresses,
        });
      })
      .catch(() => {
        // getUserProfile logs the cause. Show what the account itself knows.
        if (live) setProfile(basics);
      });

    return () => {
      live = false;
    };
  }, [isLoggedIn]);

  // Lists are read back after each change so ids and defaults match what was saved.
  const changeLists = useCallback(async (change: (uid: string) => Promise<void>) => {
    const { uid } = requireUser();
    await change(uid);
    const data = await getUserProfile(uid);
    setProfile(
      (p) => p && { ...p, paymentMethods: data.paymentMethods, deliveryAddresses: data.deliveryAddresses },
    );
  }, []);

  if (!authLoading && !isLoggedIn) {
    return (
      <div className={s.signedOut}>
        <h1>Log in to see your profile</h1>
        <p>Your addresses, payment methods and orders are saved to your account.</p>
        <Link href="/" className={s.primary}>
          Go to the home page
        </Link>
      </div>
    );
  }

  return (
    <ProfileView
      profile={profile}
      isAdmin={isAdmin}
      orders={<OrderTracking />}
      onSignOut={signOut}
      onSaveDetails={async (details) => {
        await updateUserProfile(requireUser().uid, changed(profile?.details, details));
        setProfile((p) => p && { ...p, details });
      }}
      onSavePreferences={async (preferences) => {
        await updateUserPreferences(requireUser().uid, changed(profile?.preferences, preferences));
        setProfile((p) => p && { ...p, preferences });
      }}
      onAddAddress={(a) => changeLists((uid) => addDeliveryAddress(uid, a))}
      onRemoveAddress={(id) => changeLists((uid) => deleteDeliveryAddress(uid, id))}
      onDefaultAddress={(id) => changeLists((uid) => setDefaultAddress(uid, id))}
      onAddPayment={(m) => changeLists((uid) => addPaymentMethod(uid, m))}
      onRemovePayment={(id) => changeLists((uid) => deletePaymentMethod(uid, id))}
      onDefaultPayment={(id) => changeLists((uid) => setDefaultPaymentMethod(uid, id))}
    />
  );
}
