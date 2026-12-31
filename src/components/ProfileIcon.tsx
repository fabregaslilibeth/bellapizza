"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { getCurrentUser } from "@/lib/auth";
import s from "./shell/shell.module.css";

export default function ProfileIcon() {
  const [imageError, setImageError] = useState(false);
  const { isLoggedIn } = useCart();
  const user = getCurrentUser();

  if (!isLoggedIn) return null;

  const name = user?.displayName || user?.email?.split("@")[0] || "User";
  const initials = name
    .split(" ")
    .map((word) => word.charAt(0))
    .join("")
    .slice(0, 2);

  return (
    <Link href="/profile" className={s.avatar} aria-label="Your profile">
      {initials}
      {/* Covers the initials once it has loaded */}
      {user?.photoURL && !imageError && (
        <Image src={user.photoURL} alt="" width={40} height={40} onError={() => setImageError(true)} />
      )}
    </Link>
  );
}
