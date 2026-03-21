"use client";

import { useEffect, useRef, useState } from "react";

interface ArrowDividerProps {
  flip?: boolean;       // mirror horizontally
  className?: string;
}

export default function ArrowDivider({ flip = false, className = "" }: ArrowDividerProps) {
  const ref = useRef<SVGSVGElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <svg
      ref={ref}
      width="225"
      height="263"
      viewBox="0 0 225 263"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`transition-opacity duration-700 ease-out ${visible ? "opacity-100" : "opacity-0"} ${flip ? "-scale-x-100" : ""} ${className}`}
      style={{ transitionDelay: visible ? "100ms" : "0ms" }}
    >
      <g>
        <path
          d="M206.266 254C208.962 237.817 204.219 197.643 192.253 183.319C168.466 154.842 133.459 157.189 122.955 172.686C117.983 180.022 121.891 189.92 130.855 195.38C140.842 201.464 149.167 190.281 149.464 183.748C160.964 147.471 159 73 115.455 63.2918C71.5809 53.5103 97.5219 100.217 109.454 83.8518C130.855 54.5 -6.5736 40.4912 2.4283 1.99998"
          stroke="#4d6e2c"
          strokeWidth="3"
          strokeMiterlimit="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength="1000"
          strokeDasharray="1000"
          strokeDashoffset={visible ? 0 : 1000}
          style={{
            transition: visible
              ? "stroke-dashoffset 1.4s cubic-bezier(0.4, 0, 0.2, 1) 200ms"
              : "none",
          }}
        />
        <path
          d="M223.143 239.988C220.861 240.441 219.017 241.787 217.108 243.035C210.84 247.134 205.4 253.553 203.638 261.002C202.926 252.741 199.217 242.255 191.406 238.394"
          stroke="#4d6e2c"
          strokeWidth="3"
          strokeMiterlimit="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength="1000"
          strokeDasharray="1000"
          strokeDashoffset={visible ? 0 : 1000}
          style={{
            transition: visible
              ? "stroke-dashoffset 0.5s cubic-bezier(0.4, 0, 0.2, 1) 1500ms"
              : "none",
          }}
        />
      </g>
    </svg>
  );
}
