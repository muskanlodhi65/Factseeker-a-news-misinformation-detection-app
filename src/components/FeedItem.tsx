import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle, Clock, Image, Video, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FeedItemData {
  id: string;
  platform: string;
  content: string;
  author: string;
  timestamp: string;
  status: "flagged" | "verified" | "under_review";
  confidence: number;
  contentType: "text" | "image" | "video";
}

interface FeedItemProps {
  item: FeedItemData;
  onClick?: () => void;
}

const platformEmoji: Record<string, string> = {
  "Twitter/X": "𝕏",
  Reddit: "🤖",
  WhatsApp: "💬",
  Facebook: "📘",
  YouTube: "▶",
};

const contentTypeIcon = {
  text: FileText,
  image: Image,
  video: Video,
};

export const FeedItem = ({ item, onClick }: FeedItemProps) => {
  const statusConfig = {
    flagged: {
      icon: AlertTriangle,
      color: "text-destructive",
      bgColor: "bg-destructive/10",
      borderColor: "border-destructive/20",
      badgeBg: "bg-destructive/10 text-destructive border-destructive/25",
      label: "Flagged",
      barColor: "bg-destructive",
    },
    verified: {
      icon: CheckCircle,
      color: "text-success",
      bgColor: "bg-success/10",
      borderColor: "border-success/20",
      badgeBg: "bg-success/10 text-success border-success/25",
      label: "Verified",
      barColor: "bg-success",
    },
    under_review: {
      icon: Clock,
      color: "text-warning",
      bgColor: "bg-warning/10",
      borderColor: "border-warning/20",
      badgeBg: "bg-warning/10 text-warning border-warning/25",
      label: "Under Review",
      barColor: "bg-warning",
    },
  };

  const config = statusConfig[item.status];
  const StatusIcon = config.icon;
  const ContentIcon = contentTypeIcon[item.contentType];

  return (
    <div
      onClick={onClick}
      className={cn(
        "group rounded-xl border p-4 bg-card transition-all duration-200 cursor-pointer",
        "hover:shadow-sm hover:border-primary/30",
        config.borderColor
      )}
    >
      <div className="flex items-start gap-3">
        {/* Status icon */}
        <div className={cn("p-2 rounded-lg flex-shrink-0", config.bgColor)}>
          <StatusIcon className={cn("h-4 w-4", config.color)} />
        </div>

        <div className="flex-1 min-w-0">
          {/* Top row: platform, type, author, time */}
          <div className="flex flex-wrap items-center gap-1.5 mb-2">
            <span className="text-sm font-medium text-foreground">
              {platformEmoji[item.platform] || "🌐"}
            </span>
            <Badge variant="outline" className="text-xs py-0 h-5">
              {item.platform}
            </Badge>
            <Badge variant="outline" className="text-xs py-0 h-5 gap-1">
              <ContentIcon className="h-3 w-3" />
              {item.contentType}
            </Badge>
            <span className="text-xs text-muted-foreground">•</span>
            <span className="text-xs text-muted-foreground">{item.author}</span>
            <span className="text-xs text-muted-foreground">•</span>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {item.timestamp}
            </span>
          </div>

          {/* Content */}
          <p className="text-sm text-foreground line-clamp-2 leading-relaxed mb-3">
            {item.content}
          </p>

          {/* Bottom row: status badge + confidence bar */}
          <div className="flex items-center gap-4">
            <Badge className={cn("text-xs border font-medium", config.badgeBg)}>
              {config.label}
            </Badge>
            <div className="flex-1 flex items-center gap-2">
              <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className={cn("h-full rounded-full transition-all duration-700", config.barColor)}
                  style={{ width: `${item.confidence}%` }}
                />
              </div>
              <span className={cn("text-xs font-semibold tabular-nums", config.color)}>
                {item.confidence}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
