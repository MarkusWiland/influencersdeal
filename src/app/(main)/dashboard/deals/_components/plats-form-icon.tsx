import { PLATFORMS } from "@/lib/constants";
import { Globe } from "lucide-react";
interface PlatsFormIconProps {
  platform: string
  size: number
}
export const PlatformIcon = ({ platform, size = 18 } : PlatsFormIconProps) => {
  const platformData = PLATFORMS.find(p => p.value === platform);
  const Icon = platformData?.icon || Globe;
  return <Icon size={size} className="text-muted-foreground" />;
};
