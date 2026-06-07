import { Heart } from "lucide-react";

export function PublicFooter() {
  return (
    <footer className="bg-black text-white py-5 px-6 text-center">
      <p className="flex items-center justify-center gap-1.5 text-sm">
        Made with{" "}
        <Heart
          className="inline-block text-red-500 fill-red-500"
          size={14}
          strokeWidth={2}
        />{" "}
        in Montague, PEI by Nejo Studios
      </p>
    </footer>
  );
}
