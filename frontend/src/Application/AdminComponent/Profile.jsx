import React from 'react'
import { useAuth } from "../../context/AuthContext.jsx";
import { Icon, Badge } from './AdminDashboard.jsx'
import { useNavigate } from 'react-router';


const Profile = () => {
    const { user, logOut } = useAuth();
    const navigate = useNavigate();
    const fullName = user?.fullName || "Administrator";
    const email = user?.email || "No email available";
    const role = user?.role || "admin";
    const authProvider = user?.authProvider || "local";

    const initials = fullName
      .split(" ")
      .map((name) => name[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    const HandleLogout = async () => {
        try {
            await logOut();

            navigate('/login', {replace: true});
        } catch (error) {
            console.log('logout failed: ', error);
        }
    }

    return (
      <div className="space-y-6">

        {/* Profile Header */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-[0_10px_30px_rgba(0,0,0,.035)] md:p-8">

          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex items-center gap-4">

              <div className="grid size-20 shrink-0 place-items-center rounded-2xl bg-neutral-950 text-xl font-semibold text-white">
                {initials}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-semibold tracking-tight text-neutral-950">
                    {fullName}
                  </h1>

                  <span className="rounded-full bg-[#fbecef] px-2.5 py-1 text-xs font-medium text-[#a62236]">
                    Administrator
                  </span>
                </div>

                <p className="mt-1 text-sm text-neutral-500">
                  {email}
                </p>

                <p className="mt-2 text-xs text-neutral-400">
                  Manage your administrator account and security settings.
                </p>
              </div>

            </div>

          </div>

        </section>


        {/* Account Information */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-[0_10px_30px_rgba(0,0,0,.035)] md:p-8">

          <div>
            <h2 className="text-lg font-semibold text-neutral-950">
              Account information
            </h2>

            <p className="mt-1 text-sm text-neutral-500">
              Your current Northstar administrator account details.
            </p>
          </div>


          <div className="mt-6 grid gap-5 md:grid-cols-2">

            <div>
              <label className="text-xs font-medium uppercase tracking-wider text-neutral-400">
                Full name
              </label>

              <div className="mt-2 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-neutral-900">
                {fullName}
              </div>
            </div>


            <div>
              <label className="text-xs font-medium uppercase tracking-wider text-neutral-400">
                Email address
              </label>

              <div className="mt-2 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-neutral-900">
                {email}
              </div>
            </div>


            <div>
              <label className="text-xs font-medium uppercase tracking-wider text-neutral-400">
                Account role
              </label>

              <div className="mt-2 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm capitalize text-neutral-900">
                {role}
              </div>
            </div>


            <div>
              <label className="text-xs font-medium uppercase tracking-wider text-neutral-400">
                Authentication
              </label>

              <div className="mt-2 flex items-center justify-between rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3">

                <span className="text-sm capitalize text-neutral-900">
                  {authProvider}
                </span>

                <Badge
                  tone={
                    authProvider === "google"
                      ? "accent"
                      : "neutral"
                  }
                >
                  {authProvider === "google"
                    ? "Google"
                    : "Email & Password"}
                </Badge>

              </div>
            </div>

          </div>

        </section>


        {/* Security */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-[0_10px_30px_rgba(0,0,0,.035)] md:p-8">

          <h2 className="text-lg font-semibold text-neutral-950">
            Security
          </h2>

          <p className="mt-1 text-sm text-neutral-500">
            Manage authentication and account security.
          </p>

          <div className="mt-5 flex flex-col gap-4 rounded-xl border border-neutral-200 p-4 sm:flex-row sm:items-center sm:justify-between">

            <div>
              <p className="text-sm font-medium text-neutral-900">
                Password
              </p>

              <p className="mt-1 text-xs text-neutral-400">
                {authProvider === "google"
                  ? "This account is secured through Google."
                  : "Your password is securely stored using encryption."}
              </p>
            </div>

            {authProvider === "local" && (
              <button
                onClick={() => navigate('/forgot-password')}
                type="button"
                className="cursor-pointer rounded-xl border border-neutral-200 px-4 py-2.5 text-sm font-medium text-neutral-800 transition hover:bg-neutral-50"
              >
                Change password
              </button>
            )}

          </div>

        </section>

        {/* Logout */}
        <section className="rounded-2xl border border-red-200 bg-white p-6 shadow-[0_10px_30px_rgba(0,0,0,.035)] md:p-8">

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            <div>
              <h2 className="text-lg font-semibold text-neutral-950">
                Sign out
              </h2>

              <p className="mt-1 text-sm text-neutral-500">
                Sign out of your Northstar administrator account on this device.
              </p>
            </div>

            <button
              type="button"
              onClick={HandleLogout}
              className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:border-red-300 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-500/20"
            >
              <Icon name="logout" size={17} />
              Logout
            </button>

          </div>

        </section>

      </div>
    );
  };

export default Profile