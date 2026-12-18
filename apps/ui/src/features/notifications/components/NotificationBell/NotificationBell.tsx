import { type FC, Suspense, lazy } from "react";

import { Bell } from "lucide-react";

import { cn } from "@/lib/classnames";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { useNotificationBell } from "./NotificationBell.hooks";
import type { INotificationBellProps } from "./NotificationBell.types";
import { formatBadgeCount } from "./NotificationBell.utils";

/* Loaded after the shell, so the popover stays out of the entry bundle. */
const NotificationCenterPopover = lazy(() =>
  import("../NotificationCenterPopover").then((m) => ({
    default: m.NotificationCenterPopover
  }))
);

const NotificationBell: FC<INotificationBellProps> = (props) => {
  const { unreadCount, hasUnread, ariaLabel } = useNotificationBell();

  const trigger = (
    <Button
      type='button'
      variant='ghost'
      size='icon'
      aria-label={ariaLabel}
      className={cn("relative", props.className)}
    >
      <Bell className='size-5' />
      {hasUnread ? (
        <Badge
          variant='destructive'
          className='absolute -top-1 -right-1 h-5 min-w-[1.25rem] px-1 text-[10px] leading-none'
        >
          {formatBadgeCount(unreadCount)}
        </Badge>
      ) : null}
    </Button>
  );

  /* The bell and its badge show while the popover loads. */
  return (
    <Suspense fallback={trigger}>
      <NotificationCenterPopover trigger={trigger} />
    </Suspense>
  );
};

NotificationBell.displayName = "NotificationBell";

export default NotificationBell;
export { NotificationBell };
