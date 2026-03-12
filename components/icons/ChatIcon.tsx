import { MessageCircle } from "lucide-react";

type IconProps = {
  size?: number;
  className?: string;
};

export default function ChatIcon({ size = 18, className }: IconProps) {
  return <MessageCircle size={size} className={className} />;
}
