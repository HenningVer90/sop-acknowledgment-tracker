import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, CheckCircle2, Users, FileText, Bell } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useEffect } from "react";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  // Redirect authenticated users to their dashboard
  useEffect(() => {
    if (isAuthenticated && user && !loading) {
      if (user.role === "admin") {
        setLocation("/admin");
      } else {
        setLocation("/dashboard");
      }
    }
  }, [isAuthenticated, user, loading, setLocation]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (isAuthenticated) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Navigation */}
      <nav className="border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold">SOP Tracker</div>
          <Button onClick={() => (window.location.href = getLoginUrl())}>
            Sign In
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <h1 className="text-5xl font-bold tracking-tight">
            Ensure SOP Compliance Across Your Organization
          </h1>
          <p className="text-xl text-muted-foreground">
            A modern platform for distributing Standard Operating Procedures and tracking acknowledgments with timestamps and device verification.
          </p>
          <Button
            size="lg"
            onClick={() => (window.location.href = getLoginUrl())}
            className="gap-2"
          >
            Get Started
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20 space-y-12">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold">Why SOP Tracker?</h2>
          <p className="text-muted-foreground">Everything you need to manage SOPs effectively</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Feature 1 */}
          <Card>
            <CardHeader>
              <FileText className="h-8 w-8 text-blue-600 mb-2" />
              <CardTitle>Easy SOP Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Upload and assign SOPs to specific departments. Track who needs to acknowledge each procedure.
              </CardDescription>
            </CardContent>
          </Card>

          {/* Feature 2 */}
          <Card>
            <CardHeader>
              <CheckCircle2 className="h-8 w-8 text-green-600 mb-2" />
              <CardTitle>Verified Acknowledgments</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Capture timestamps and device information when users acknowledge SOPs. Create an audit trail for compliance.
              </CardDescription>
            </CardContent>
          </Card>

          {/* Feature 3 */}
          <Card>
            <CardHeader>
              <Bell className="h-8 w-8 text-orange-600 mb-2" />
              <CardTitle>Real-time Notifications</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Notify users immediately when new SOPs are released. Track acknowledgment status in real-time.
              </CardDescription>
            </CardContent>
          </Card>

          {/* Feature 4 */}
          <Card>
            <CardHeader>
              <Users className="h-8 w-8 text-purple-600 mb-2" />
              <CardTitle>Department Management</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Organize users by department and assign role-based access. Admins have full control and oversight.
              </CardDescription>
            </CardContent>
          </Card>

          {/* Feature 5 */}
          <Card>
            <CardHeader>
              <CheckCircle2 className="h-8 w-8 text-indigo-600 mb-2" />
              <CardTitle>Compliance Tracking</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Monitor acknowledgment rates and identify users who haven't reviewed critical SOPs yet.
              </CardDescription>
            </CardContent>
          </Card>

          {/* Feature 6 */}
          <Card>
            <CardHeader>
              <FileText className="h-8 w-8 text-red-600 mb-2" />
              <CardTitle>Audit Trail</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Complete record of all SOP acknowledgments with timestamps and device identifiers for accountability.
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20 text-center space-y-6">
        <h2 className="text-3xl font-bold">Ready to improve compliance?</h2>
        <p className="text-muted-foreground text-lg">
          Start tracking SOP acknowledgments today with our simple, powerful platform.
        </p>
        <Button
          size="lg"
          onClick={() => (window.location.href = getLoginUrl())}
          className="gap-2"
        >
          Sign In to Get Started
        </Button>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/50 py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; 2025 SOP Acknowledgment Tracker. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
