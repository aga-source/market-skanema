import { Search } from "lucide-react";

type IconProps = {
  size?: number;
  className?: string;
};

export default function DetailIcon({ size = 18, className }: IconProps) {
  return <Search size={size} className={className} />;
}
