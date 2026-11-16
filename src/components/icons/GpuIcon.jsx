import React from 'react';

export default function GpuIcon(props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20px"
      height="20px"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <title>gpu</title>
      <g>
        <path d="M3 4v14M3 6h17a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H3" />
        <path d="M9 13a2 2 0 1 0 0-4a2 2 0 0 0 0 4m6-4v4m3-4v4M7 16v3h8v-3" />
      </g>
    </svg>
  );
}