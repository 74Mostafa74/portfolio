import React from "react";

const DockerLogo = ({ color = "#8C8C8C" }: { color?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
    {/* whale body — primary shade */}
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      style={{ fill: color }}
      d="M73.8 50.8h11.3v11.5h5.7c2.6 0 5.3-.5 7.8-1.3 1.2-.4 2.6-1 3.8-1.7-1.6-2.1-2.4-4.7-2.6-7.3-.3-3.5.4-8.1 2.8-10.8l1.2-1.4 1.4 1.1c3.6 2.9 6.5 6.8 7.1 11.4 4.3-1.3 9.3-1 13.1 1.2l1.5.9-.8 1.6c-3.2 6.2-9.9 8.2-16.4 7.8-9.8 24.3-31 35.8-56.8 35.8-13.3 0-25.5-5-32.5-16.8l-.1-.2-1-2.1c-2.4-5.2-3.1-10.9-2.6-16.6l.2-1.7h9.6V50.8h11.3V39.6h22.5V28.3h13.5v22.5z"
    />
    {/* container cells — muted secondary shade */}
    <g fill="var(--ink-muted)">
      <path d="M28.4 52.7h9.8v9.8h-9.8z" />
      <path d="M39.6 41.5h9.8v9.8h-9.8z" />
      <path d="M39.6 52.7h9.8v9.8h-9.8z" />
      <path d="M50.9 41.5h9.8v9.8h-9.8z" />
      <path d="M50.9 52.7h9.8v9.8h-9.8z" />
      <path d="M62.2 30.2H72V40h-9.8z" />
      <path d="M62.2 41.5H72v9.8h-9.8z" />
      <path d="M62.2 52.7H72v9.8h-9.8z" />
      <path d="M73.5 52.7h9.8v9.8h-9.8z" />
    </g>
    {/* porthole — primary shade */}
    <circle cx="48.8" cy="81" r="2.4" fill="var(--bg)" />
  </svg>
);

export default DockerLogo;
