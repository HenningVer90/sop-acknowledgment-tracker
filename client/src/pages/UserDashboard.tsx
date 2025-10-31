import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useDeviceInfo } from "@/hooks/useDeviceInfo";
import { AlertCircle, CheckCircle2, FileText } from "lucide-react";
import { useState } from "react";
import SOPDetailModal from "@/components/user/SOPDetailModal";

export default function UserDashboard() {
  const { user, loading } = useAuth();
  const deviceInfo = useDeviceInfo();
  const [selectedSOP, setSelectedSOP] = useState<number | null>(null);

  const { data: pendingSOPs, refetch: refetchSOPs } = trpc.sops.list.useQuery();
  const { data: acknowledgmentHistory } = trpc.acknowledgments.getByUser.useQuery();

  if (loading) {
    return <DashboardLayout>Loading...</DashboardLayout>;
  }

  const pendingCount = pendingSOPs?.length || 0;
  const acknowledgedCount = acknowledgmentHistory?.length || 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My SOPs</h1>
          <p className="text-muted-foreground mt-2">Review and acknowledge Standard Operating Procedures</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Acknowledgments</CardTitle>
              <AlertCircle className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingCount}</div>
              <p className="text-xs text-muted-foreground">SOPs awaiting your acknowledgment</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Acknowledged</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{acknowledgedCount}</div>
              <p className="text-xs text-muted-foreground">Total SOPs acknowledged</p>
            </CardContent>
          </Card>
        </div>

        {/* Pending SOPs */}
        <Card>
          <CardHeader>
            <CardTitle>Pending SOPs</CardTitle>
            <CardDescription>Review and acknowledge these procedures</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {pendingSOPs && pendingSOPs.length > 0 ? (
              pendingSOPs.map((sop) => (
                <div
                  key={sop.id}
                  className="flex items-start justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start gap-3 flex-1">
                    <FileText className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <h4 className="font-medium">{sop.title}</h4>
                      <p className="text-sm text-muted-foreground">{sop.description}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Uploaded: {new Date(sop.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={() => setSelectedSOP(sop.id)}
                    className="ml-2 flex-shrink-0"
                  >
                    Review & Acknowledge
                  </Button>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <CheckCircle2 className="h-12 w-12 mx-auto mb-2 text-green-600 opacity-50" />
                <p className="text-muted-foreground">All caught up! No pending SOPs.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Acknowledgment History */}
        <Card>
          <CardHeader>
            <CardTitle>Acknowledgment History</CardTitle>
            <CardDescription>Your past SOP acknowledgments</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {acknowledgmentHistory && acknowledgmentHistory.length > 0 ? (
              acknowledgmentHistory.map((ack) => (
                <div key={ack.id} className="flex items-start justify-between p-3 border rounded-lg">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">SOP #{ack.sopId}</p>
                      <p className="text-sm text-muted-foreground">
                        Acknowledged: {new Date(ack.acknowledgedAt).toLocaleString()}
                      </p>
                      {ack.deviceUUID && (
                        <p className="text-xs text-muted-foreground">Device: {ack.deviceUUID}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-4">No acknowledgments yet</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* SOP Detail Modal */}
      {selectedSOP && (
        <SOPDetailModal
          sopId={selectedSOP}
          deviceInfo={deviceInfo}
          onClose={() => setSelectedSOP(null)}
          onAcknowledged={() => {
            setSelectedSOP(null);
            refetchSOPs();
          }}
        />
      )}
    </DashboardLayout>
  );
}
