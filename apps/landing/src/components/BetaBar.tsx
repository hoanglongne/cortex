"use client";
/* eslint-disable @next/next/no-img-element -- plain static wordmark */

import { useEffect, useState } from "react";

/**
 * A slim bar that follows the scroll with the sign-up button, once the hero is
 * out of view. It steps aside while the sign-up form itself is on screen.
 */
export function BetaBar() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const hero = document.querySelector(".b-hero");
    const form = document.getElementById("dang-ky");
    if (!hero || !form || !("IntersectionObserver" in window)) return;
    let pastHero = false;
    let atForm = false;
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.target === hero) pastHero = !e.isIntersecting && e.boundingClientRect.top < 0;
        if (e.target === form) atForm = e.isIntersecting;
      }
      setShow(pastHero && !atForm);
    });
    io.observe(hero);
    io.observe(form);
    return () => io.disconnect();
  }, []);
  return (
    <div className={`b-bar${show ? " on" : ""}`} aria-hidden={!show}>
      <div className="b-wrap b-bar-in">
        <span>
          <img className="b-logo-d" src="/brand/lexica-wordmark-dark.svg" alt="" />
          <img className="b-logo-l" src="/brand/lexica-wordmark-light.svg" alt="" />
        </span>
        <a className="b-btn" href="#dang-ky" tabIndex={show ? undefined : -1}>Đăng ký dùng thử</a>
      </div>
    </div>
  );
}
