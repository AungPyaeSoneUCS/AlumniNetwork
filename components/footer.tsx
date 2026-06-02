// file: components/footer.tsx

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-4 text-center">
        <p className="text-sm font-medium text-slate-500">
          © {new Date().getFullYear()} Alumni Network. All rights reserved.
        </p>
      </div>
    </footer>
  );
}