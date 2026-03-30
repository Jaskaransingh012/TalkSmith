"use client";

import { useUser, useAuth } from "@clerk/nextjs";
import { useEffect } from "react";

export default function UserSyncProvider({
  children,
}: {
  children: React.ReactNode;
}) {

  console.log("UserSyncProvider rendered");

  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();

  useEffect(() => {
    console.log("useEffect triggered");

    const syncUser = async () => {
      console.log("hitted");

      const token = await getToken();

      await fetch("http://localhost:8080/api/users/sync-user", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });
    };
    if(isLoaded && user){
      syncUser();
    }
    

  }, [user, isLoaded]);

  return <>{children}</>;
}