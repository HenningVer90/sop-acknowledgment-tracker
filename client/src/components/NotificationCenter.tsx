import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Bell, X } from "lucide-react";
import { toast } from "sonner";

export default function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const { data: notifications, refetch } = trpc.notifications.list.useQuery();
  const markAsRead = trpc.notifications.markAsRead.useMutation();

  // Refetch notifications periodically
  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
    }, 30000); // Every 30 seconds

    return () => clearInterval(interval);
  }, [refetch]);

  const unreadCount = notifications?.filter((n) => !n.readAt).length || 0;

  const handleMarkAsRead = async (notificationId: number) => {
    try {
      await markAsRead.mutateAsync({ id: notificationId });
      refetch();
    } catch (error) {
      toast.error("Failed to mark notification as read");
    }
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-0 right-0 h-2 w-2 bg-red-600 rounded-full" />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="flex items-center justify-between px-4 py-2">
          <h3 className="font-semibold">Notifications</h3>
          {unreadCount > 0 && (
            <span className="text-xs bg-red-600 text-white px-2 py-1 rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
        <DropdownMenuSeparator />

        <div className="max-h-96 overflow-y-auto">
          {notifications && notifications.length > 0 ? (
            notifications.map((notification) => (
              <div
                key={notification.id}
                className={`px-4 py-3 border-b last:border-b-0 cursor-pointer hover:bg-muted/50 transition-colors ${
                  !notification.readAt ? "bg-muted/30" : ""
                }`}
                onClick={() => handleMarkAsRead(notification.id)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{notification.title}</p>
                    {notification.message && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {notification.message}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(notification.sentAt).toLocaleString()}
                    </p>
                  </div>
                  {!notification.readAt && (
                    <div className="h-2 w-2 bg-blue-600 rounded-full flex-shrink-0 mt-1" />
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="px-4 py-8 text-center text-muted-foreground">
              <p>No notifications</p>
            </div>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
