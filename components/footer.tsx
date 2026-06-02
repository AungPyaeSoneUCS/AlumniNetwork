// file: components/footer.tsx

import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      

      <div className="border-t border-slate-200 px-4 py-4 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} Alumni Network. All rights reserved.
      </div>
    </footer>
  );
}