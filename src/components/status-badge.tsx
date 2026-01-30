import { Badge } from "./ui/badge";

const StatusBadge = ({ status }) => {
  const config = STATUS_CONFIG[status];
  if (!config) return null;
  const Icon = config.icon;
  
  return (
    <Badge variant="outline" className="gap-1.5" style={{ borderColor: config.color, color: config.color }}>
      <Icon size={12} />
      {config.label}
    </Badge>
  );
};