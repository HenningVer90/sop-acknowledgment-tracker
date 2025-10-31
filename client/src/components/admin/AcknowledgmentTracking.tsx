import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CheckCircle2, Clock, User, Calendar } from "lucide-react";

export default function AcknowledgmentTracking() {
  const [selectedSOP, setSelectedSOP] = useState<string>("");

  const { data: sops } = trpc.sops.list.useQuery();
  const { data: acknowledgments } = trpc.acknowledgments.getBySOPId.useQuery(
    { sopId: parseInt(selectedSOP) },
    { enabled: !!selectedSOP }
  );

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold">Acknowledgment Tracking</h3>
        <p className="text-sm text-muted-foreground">Track who has acknowledged each SOP</p>
      </div>

      <div>
        <label className="text-sm font-medium">Select SOP</label>
        <Select value={selectedSOP} onValueChange={setSelectedSOP}>
          <SelectTrigger>
            <SelectValue placeholder="Select an SOP to view acknowledgments" />
          </SelectTrigger>
          <SelectContent>
            {sops?.map((sop) => (
              <SelectItem key={sop.id} value={sop.id.toString()}>
                {sop.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {selectedSOP && (
        <div className="space-y-2">
          {acknowledgments && acknowledgments.length > 0 ? (
            acknowledgments.map((ack) => (
              <Card key={ack.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <CheckCircle2 className="h-5 w-5 text-green-600 mt-1 flex-shrink-0" />
                      <div className="flex-1">
                        <CardTitle className="text-base flex items-center gap-2">
                          <User className="h-4 w-4" />
                          User #{ack.userId}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-2 mt-1">
                          <Calendar className="h-4 w-4" />
                          {new Date(ack.acknowledgedAt).toLocaleString()}
                        </CardDescription>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  {ack.deviceUUID && (
                    <p>
                      <span className="font-medium">Device UUID:</span> {ack.deviceUUID}
                    </p>
                  )}
                  {ack.deviceName && (
                    <p>
                      <span className="font-medium">Device:</span> {ack.deviceName}
                    </p>
                  )}
                  {ack.ipAddress && (
                    <p>
                      <span className="font-medium">IP Address:</span> {ack.ipAddress}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="pt-6 text-center text-muted-foreground">
                <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No acknowledgments yet for this SOP</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
