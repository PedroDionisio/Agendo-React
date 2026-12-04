import { createContext, useContext, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "../services/supabase";
import {
  changePassword as changePasswordApi,
  deleteAccount as deleteAccountApi,
  login,
  logout,
  logoutEverywhere,
  requestPasswordReset,
  signup,
  updatePassword,
} from "../services/apiAuth";
import {
  getProfile,
  removeAvatar as removeAvatarApi,
  updatePreferences as updatePreferencesApi,
  updateProfile as updateProfileApi,
  uploadAvatar as uploadAvatarApi,
} from "../services/apiProfile";

const AuthContext = createContext();

function AuthProvider({ children }) {
  const [sessionUser, setSessionUser] = useState(undefined);
  const [profile, setProfile] = useState(null);
  const queryClient = useQueryClient();

  useEffect(
    function () {
      const { data } = supabase.auth.onAuthStateChange((event, session) => {
        if (event === "SIGNED_OUT") queryClient.clear();

        setSessionUser(
          session ? { id: session.user.id, email: session.user.email } : null,
        );
      });

      return () => data.subscription.unsubscribe();
    },
    [queryClient],
  );

  const userId = sessionUser?.id;

  useEffect(
    function () {
      if (!userId) return;
      let ignore = false;

      async function loadProfile() {
        try {
          const data = await getProfile(userId);
          if (!ignore) setProfile(data);
        } catch {
          if (!ignore)
            setProfile({ id: userId, name: "", bio: "", avatarUrl: null });
        }
      }

      loadProfile();
      return () => {
        ignore = true;
      };
    },
    [userId],
  );

  async function updateProfile(changes) {
    const data = await updateProfileApi(userId, changes);
    setProfile(data);
  }

  async function uploadAvatar(image) {
    const data = await uploadAvatarApi(userId, image);
    setProfile(data);
  }

  async function removeAvatar() {
    const data = await removeAvatarApi(userId);
    setProfile(data);
  }

  async function updatePreferences(changes) {
    const data = await updatePreferencesApi(userId, {
      calendarView: profile.calendarView,
      taskSort: profile.taskSort,
      ...changes,
    });
    setProfile(data);
  }

  function changePassword({ currentPassword, newPassword }) {
    return changePasswordApi({
      email: sessionUser.email,
      currentPassword,
      newPassword,
    });
  }

  function deleteAccount() {
    return deleteAccountApi(userId);
  }

  const isCheckingSession = sessionUser === undefined;
  const isLoadingProfile = Boolean(sessionUser) && profile?.id !== userId;
  const isLoading = isCheckingSession || isLoadingProfile;

  const user =
    sessionUser && !isLoadingProfile
      ? {
          id: sessionUser.id,
          email: sessionUser.email,
          name: profile.name || sessionUser.email,
          bio: profile.bio,
          avatarUrl: profile.avatarUrl,
          calendarView: profile.calendarView ?? "mes",
          taskSort: profile.taskSort ?? "criacao",
        }
      : null;

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        signup,
        logout,
        requestPasswordReset,
        updatePassword,
        updateProfile,
        uploadAvatar,
        removeAvatar,
        updatePreferences,
        changePassword,
        logoutEverywhere,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined)
    throw new Error("useAuth tem de ser usado dentro do AuthProvider");
  return context;
}

export { AuthProvider, useAuth };
