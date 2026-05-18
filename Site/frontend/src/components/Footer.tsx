import { useEffect, useState } from "react";

export default function Footer() {
  const [version, setVersion] = useState<string>("...");

  useEffect(() => {
    fetch(`${import.meta.env.VITE_BACKEND_URL}/version`)
      .then((r) => r.json())
      .then((d) => setVersion(d.version ?? "unknown"))
      .catch(() => setVersion("unknown"));
  }, []);

  return (
    <footer className="w-full h-auto bg-[#0d1117] py-2 text-center text-xs opacity-40">
      v{version}
    </footer>
  );
}
