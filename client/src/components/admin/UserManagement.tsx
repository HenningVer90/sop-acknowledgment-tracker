import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Users as UsersIcon, UserPlus } from "lucide-react";
import { toast } from "sonner";

export default function UserManagement() {
  const [selectedUser, setSelectedUser] = useState<string>("");
  const [selectedDepartment, setSelectedDepartment] = useState<string>("");
  const [isOpen, setIsOpen] = useState(false);

  const { data: users, refetch: refetchUsers } = trpc.users.list.useQuery();
  const { data: departments } = trpc.departments.list.useQuery();
  const assignToDept = trpc.users.assignToDepartment.useMutation();

  const handleAssign = async () => {
    if (!selectedUser || !selectedDepartment) {
      toast.error("Please select both user and department");
      return;
    }

    try {
      await assignToDept.mutateAsync({
        userId: parseInt(selectedUser),
        departmentId: parseInt(selectedDepartment),
      });

      toast.success("User assigned to department");
      setSelectedUser("");
      setSelectedDepartment("");
      setIsOpen(false);
      refetchUsers();
    } catch (error) {
      toast.error("Failed to assign user");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">User Management</h3>
          <p className="text-sm text-muted-foreground">Assign users to departments</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <UserPlus className="h-4 w-4" />
              Assign User
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Assign User to Department</DialogTitle>
              <DialogDescription>Select a user and assign them to a department</DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">User</label>
                <Select value={selectedUser} onValueChange={setSelectedUser}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select user" />
                  </SelectTrigger>
                  <SelectContent>
                    {users?.map((user) => (
                      <SelectItem key={user.id} value={user.id.toString()}>
                        {user.name || user.email || `User #${user.id}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium">Department</label>
                <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments?.map((dept) => (
                      <SelectItem key={dept.id} value={dept.id.toString()}>
                        {dept.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAssign} disabled={assignToDept.isPending}>
                  {assignToDept.isPending ? "Assigning..." : "Assign"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-2">
        {users && users.length > 0 ? (
          users.map((user) => (
            <Card key={user.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                    <UsersIcon className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-base">{user.name || "Unknown User"}</CardTitle>
                    <CardDescription>{user.email}</CardDescription>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium capitalize">{user.role}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(user.lastSignedIn).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              No users found.
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
