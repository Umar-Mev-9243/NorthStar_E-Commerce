import "./App.css";
import { useState } from "react";
import { Outlet, useLocation, useNavigate, } from "react-router";
import { useAuth } from "./context/AuthContextValue.js";
import Loader from "./AuthLayout/Loader.jsx";
import NorthstarWelcome from "./AuthLayout/NorthStarWelcome.jsx";
import { FallingLeaves } from 'falling-leaves/react';

const INTRO_SEEN_KEY = "northstar:intro-seen";

const AUTH_PATHS = new Set([
  "/",
  "/login",
  "/register",
  "/forgot-password",
  "/verify-otp",
  "/reset-password",
]);

function hasSeenNorthstarIntro() {
  try {
    return (
      window.sessionStorage.getItem(INTRO_SEEN_KEY) === "true"
    );
  } catch {
    return false;
  }
}

function App() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const { pathname, search, hash } = location;

  const navigate = useNavigate();

  const [showNorthstarWelcome, setShowNorthstarWelcome] = useState(() => !hasSeenNorthstarIntro());

  const handleOpenNorthstar = () => {
    setShowNorthstarWelcome(false);

    const destination =
      pathname === "/"
        ? `/login${search}${hash}`
        : `${pathname}${search}${hash}`;

    navigate(destination, {
      replace: true,
    });
  };

  const handleIntroStart = () => {
    try {
      window.sessionStorage.setItem(INTRO_SEEN_KEY, "true");
    } catch {
      // The current page can still continue if storage is unavailable.
    }
  };

  const isAppRoute =
    pathname === "/dashboard" ||
    pathname === "/admin" ||
    pathname === "/addproduct" ||
    pathname.startsWith("/edit-product/");

  if (showNorthstarWelcome) {
    return (
      <NorthstarWelcome
        onOpenStart={handleIntroStart}
        onOpen={handleOpenNorthstar}
      />
    );
  }

  if (loading) {
    return <Loader />;
  }

  /*
    These are authenticated application pages.

    RoleRoute handles the actual authentication/authorization
    for these routes, so we simply render the nested route here.
  */
  if (isAppRoute) {
    return <Outlet />;
  }

  /*
    Login / Register / Forgot Password / Reset Password
    keep the two-column authentication layout.
  */
  if (!user || AUTH_PATHS.has(pathname)) {
    return (
      <main className="auth-shell">
        <FallingLeaves fullScreen count={50}/>
        <section
          key={pathname}
          className="auth-intro"
          aria-label="Product introduction"
        >
          <div className="intro-topline">
            <div className="brand-mark">N</div>
            <span className="collection-tag">
              Collection 04 / 2026
            </span>
          </div>

          <div className="visual-stage" aria-hidden="true">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />

            <div className="product-figure">
              <span className="product-handle product-handle-left" />
              <span className="product-handle product-handle-right" />
              <span className="product-label">N / 04</span>
            </div>

            <span className="floating-note note-top">
              01
            </span>

            <span className="floating-note note-bottom">
              Made to last
            </span>
          </div>

          <p className="eyebrow">NORTHSTAR / GOODS</p>

          <h1>Everyday objects, considered.</h1>

          <p className="intro-copy">
            Thoughtfully chosen pieces for the way you live,
            work, and gather.
          </p>

          <div className="intro-footer">
            <span className="status-dot" />
            <span>
              Free shipping on orders over $150.
            </span>
          </div>
        </section>

        <section className="auth-panel">
          <Outlet />

          <footer className="panel-footer">
            <span>Northstar goods</span>
            <span>Thoughtfully made</span>
          </footer>
        </section>
      </main>
    );
  }

  /*
    Handles authenticated users visiting non-auth pages
    that are not part of the main application.
  */
  return <Outlet />;
}

export default App;