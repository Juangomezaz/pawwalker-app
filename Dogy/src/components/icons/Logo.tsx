import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 4.5C8 4.5 5 7.5 5 11.5c0 2.2 1.8 4 4 4h6c2.2 0 4-1.8 4-4s-1.8-4-4-4" />
      <path d="M12 11.5V14" />
      <path d="M9 15.5c0 1.7-1.3 3-3 3" />
      <path d="M15 15.5c0 1.7 1.3 3 3 3" />
      <path d="M10 11.5c.5-.5 1.5-.5 2 0" />
      <path d="M12 11.5c-.5-.5-1.5-.5-2 0" />
    </svg>
  );
}
