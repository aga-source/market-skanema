import { Share2 } from "lucide-react";

type IconProps = {
  size?: number;
  className?: string;
};

export default function ShareIcon({ size = 18, className }: IconProps) {
  return <Share2 size={size} className={className} />;
}
