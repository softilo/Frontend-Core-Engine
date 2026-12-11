import React from "react";
import { redirect } from "next/navigation";
import { ProfileForm } from "../../../components/module/core/profile/ProfileForm";
import { SIGNIN_ROUTE } from "../../../lib/auth-utils";
import { getSessionUser } from "../../../services/core/auth.service";
import { getMyProfile } from "../../../services/core/user.service";

export default async function MyProfilePage() {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    redirect(SIGNIN_ROUTE);
  }

  const profileRes = await getMyProfile();
  const profileUser =
    profileRes.success && profileRes.data ? profileRes.data : sessionUser;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          My Profile
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage your personal account details.
        </p>
      </div>

      <ProfileForm initialUser={profileUser} />
    </div>
  );
}
