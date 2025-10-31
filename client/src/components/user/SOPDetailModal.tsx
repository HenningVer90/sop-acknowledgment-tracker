import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Streamdown } from "streamdown";
import { Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import type { DeviceInfo } from "@/hooks/useDeviceInfo";

interface SOPDetailModalProps {
  sopId: number;
  deviceInfo: DeviceInfo | null;
  onClose: () => void;
  onAcknowledged: () => void;
}

export default function SOPDetailModal({
  sopId,
  deviceInfo,
  onClose,
  onAcknowledged,
}: SOPDetailModalProps) {
  const [isAcknowledging, setIsAcknowledging] = useState(false);

  const { data: sop, isLoading } = trpc.sops.getById.useQuery({ id: sopId });
  const submitAck = trpc.acknowledgments.submit.useMutation();

  const handleAcknowledge = async () => {
    if (!deviceInfo) {
      toast.error("Device information not available");
      return;
    }

    setIsAcknowledging(true);
    try {
      await submitAck.mutateAsync({
        sopId,
        deviceUUID: deviceInfo.uuid,
        deviceName: deviceInfo.name,
        ipAddress: deviceInfo.ipAddress,
        userAgent: deviceInfo.userAgent,
      });

      toast.success("SOP acknowledged successfully");
      onAcknowledged();
    } catch (error: any) {
      if (error.message?.includes("already acknowledged")) {
        toast.error("You have already acknowledged this SOP");
      } else {
        toast.error("Failed to acknowledge SOP");
      }
    } finally {
      setIsAcknowledging(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{sop?.title}</DialogTitle>
          <DialogDescription>{sop?.description}</DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : sop ? (
          <div className="space-y-6">
            {/* SOP Content */}
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <Streamdown>{sop.content}</Streamdown>
            </div>

            {/* Device Information */}
            <div className="bg-muted p-4 rounded-lg space-y-2 text-sm">
              <h4 className="font-semibold">Acknowledgment Details</h4>
              {deviceInfo ? (
                <>
                  <p>
                    <span className="font-medium">Device UUID:</span> {deviceInfo.uuid}
                  </p>
                  {deviceInfo.name && (
                    <p>
                      <span className="font-medium">Device:</span> {deviceInfo.name}
                    </p>
                  )}
                  {deviceInfo.ipAddress && (
                    <p>
                      <span className="font-medium">IP Address:</span> {deviceInfo.ipAddress}
                    </p>
                  )}
                  <p>
                    <span className="font-medium">Timestamp:</span> {new Date().toLocaleString()}
                  </p>
                </>
              ) : (
                <p className="text-muted-foreground">Loading device information...</p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button
                onClick={handleAcknowledge}
                disabled={isAcknowledging || !deviceInfo}
                className="gap-2"
              >
                {isAcknowledging ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Acknowledging...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Acknowledge Receipt
                  </>
                )}
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-center text-muted-foreground">SOP not found</p>
        )}
      </DialogContent>
    </Dialog>
  );
}
