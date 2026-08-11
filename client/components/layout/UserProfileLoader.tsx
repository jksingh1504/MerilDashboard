"use client";

import { useEffect } from "react";
import { fetchCurrentUser } from "@/features/user/userSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export function UserProfileLoader() {
  const dispatch = useAppDispatch();
  const { profile, status } = useAppSelector((state) => state.user);

  useEffect(() => {
    if (!profile && status === "idle") {
      dispatch(fetchCurrentUser());
    }
  }, [dispatch, profile, status]);

  return null;
}
