import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { Plus, Trash2, Eye } from "lucide-react";
import { toast } from "sonner";

export default function SOPManagement() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<string>("");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    content: "",
  });

  const { data: departments } = trpc.departments.list.useQuery();
  const { data: sops, refetch: refetchSOPs } = trpc.sops.list.useQuery();
  const createSOP = trpc.sops.create.useMutation();
  const deactivateSOP = trpc.sops.deactivate.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedDepartment) {
      toast.error("Please select a department");
      return;
    }

    try {
      await createSOP.mutateAsync({
        title: formData.title,
        description: formData.description,
        content: formData.content,
        departmentId: parseInt(selectedDepartment),
      });

      toast.success("SOP created successfully");
      setFormData({ title: "", description: "", content: "" });
      setSelectedDepartment("");
      setIsOpen(false);
      refetchSOPs();
    } catch (error) {
      toast.error("Failed to create SOP");
    }
  };

  const handleDelete = async (sopId: number) => {
    if (confirm("Are you sure you want to deactivate this SOP?")) {
      try {
        await deactivateSOP.mutateAsync({ id: sopId });
        toast.success("SOP deactivated");
        refetchSOPs();
      } catch (error) {
        toast.error("Failed to deactivate SOP");
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Standard Operating Procedures</h3>
          <p className="text-sm text-muted-foreground">Upload and manage SOPs for departments</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Upload SOP
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Upload New SOP</DialogTitle>
              <DialogDescription>Create and assign a new SOP to a department</DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="department">Department</Label>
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

              <div>
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  placeholder="SOP Title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  placeholder="Brief description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="content">Content</Label>
                <Textarea
                  id="content"
                  placeholder="SOP content (markdown supported)"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  rows={8}
                  required
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createSOP.isPending}>
                  {createSOP.isPending ? "Creating..." : "Create SOP"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-2">
        {sops && sops.length > 0 ? (
          sops.map((sop) => (
            <Card key={sop.id}>
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle className="text-base">{sop.title}</CardTitle>
                    <CardDescription>{sop.description}</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(sop.id)}
                      disabled={deactivateSOP.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                <p>Created: {new Date(sop.createdAt).toLocaleDateString()}</p>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              No SOPs created yet. Upload one to get started.
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
