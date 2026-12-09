import '../chatbot.css';
import type { ReactNode } from 'react';
import './prototype.css';
export default function InternalLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
