// file: components/footer.tsx

export default function Footer() {
  return (
    <footer className="shrink-0 border-t border-slate-200 bg-white">
      <div className="flex h-12 items-center justify-center px-4">
        <p className="text-xs font-medium text-slate-500 sm:text-sm">
          © {new Date().getFullYear()} Alumni Network. All rights reserved.
        </p>
      </div>
    </footer>
  );
}