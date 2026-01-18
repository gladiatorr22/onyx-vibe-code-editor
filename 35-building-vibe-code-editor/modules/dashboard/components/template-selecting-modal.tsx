"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import {
  ChevronRight,
  Search,
  Code2,
  Server,
  Globe,
  Zap,
  Check,
  Plus,
} from "lucide-react";
import { useState } from "react";

type TemplateSelectionModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    title: string;
    template: "REACT" | "NEXTJS" | "EXPRESS" | "VUE" | "HONO" | "ANGULAR";
    description?: string;
  }) => void;
};

interface TemplateOption {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  tags: string[];
  category: "frontend" | "backend" | "fullstack";
}

const templates: TemplateOption[] = [
  {
    id: "react",
    name: "React",
    description: "A JavaScript library for building user interfaces",
    icon: <Code2 className="size-5" />,
    tags: ["UI", "Frontend"],
    category: "frontend",
  },
  {
    id: "nextjs",
    name: "Next.js",
    description: "The React framework for production",
    icon: <Globe className="size-5" />,
    tags: ["SSR", "Fullstack"],
    category: "fullstack",
  },
  {
    id: "express",
    name: "Express",
    description: "Fast, minimalist web framework for Node.js",
    icon: <Server className="size-5" />,
    tags: ["API", "Backend"],
    category: "backend",
  },
  {
    id: "vue",
    name: "Vue.js",
    description: "Progressive JavaScript framework",
    icon: <Code2 className="size-5" />,
    tags: ["UI", "Frontend"],
    category: "frontend",
  },
  {
    id: "hono",
    name: "Hono",
    description: "Fast, lightweight, built on Web Standards",
    icon: <Zap className="size-5" />,
    tags: ["API", "Backend"],
    category: "backend",
  },
  {
    id: "angular",
    name: "Angular",
    description: "Web framework for building applications",
    icon: <Globe className="size-5" />,
    tags: ["Fullstack", "TypeScript"],
    category: "fullstack",
  },
];

const TemplateSelectionModal = ({
  isOpen,
  onClose,
  onSubmit,
}: TemplateSelectionModalProps) => {
  const [step, setStep] = useState<"select" | "configure">("select");
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState<"all" | "frontend" | "backend" | "fullstack">("all");
  const [projectName, setProjectName] = useState("");

  const filteredTemplates = templates.filter((template) => {
    const matchesSearch =
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = category === "all" || template.category === category;
    return matchesCategory && matchesSearch;
  });

  const handleSelectTemplate = (templateId: string) => {
    setSelectedTemplate(templateId);
  };

  const handleContinue = () => {
    if (selectedTemplate) {
      setStep("configure");
    }
  };

  const handleCreateProject = () => {
    if (selectedTemplate) {
      const templateMap: Record<string, "REACT" | "NEXTJS" | "EXPRESS" | "VUE" | "HONO" | "ANGULAR"> = {
        react: "REACT",
        nextjs: "NEXTJS",
        express: "EXPRESS",
        vue: "VUE",
        hono: "HONO",
        angular: "ANGULAR",
      };

      const template = templates.find((t) => t.id === selectedTemplate);
      onSubmit({
        title: projectName || `New ${template?.name} Project`,
        template: templateMap[selectedTemplate] || "REACT",
        description: template?.description,
      });
      onClose();
      setStep("select");
      setSelectedTemplate(null);
      setProjectName("");
    }
  };

  const handleBack = () => {
    setStep("select");
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
          setStep("select");
          setSelectedTemplate(null);
          setProjectName("");
        }
      }}
    >
      <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
        {step === "select" ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-lg font-semibold flex items-center gap-2">
                <Plus className="size-4" />
                Select a Template
              </DialogTitle>
              <DialogDescription className="text-sm">
                Choose a template to create your playground
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-4 py-4">
              {/* Search and Filter */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 h-9 text-sm"
                  />
                </div>

                <Tabs defaultValue="all" onValueChange={(v) => setCategory(v as any)}>
                  <TabsList className="h-9">
                    <TabsTrigger value="all" className="text-xs px-3">All</TabsTrigger>
                    <TabsTrigger value="frontend" className="text-xs px-3">Frontend</TabsTrigger>
                    <TabsTrigger value="backend" className="text-xs px-3">Backend</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              {/* Templates Grid */}
              <RadioGroup value={selectedTemplate || ""} onValueChange={handleSelectTemplate}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {filteredTemplates.map((template) => (
                    <div
                      key={template.id}
                      className={`relative flex items-start gap-3 p-4 border rounded-xl cursor-pointer transition-all
                        ${selectedTemplate === template.id
                          ? "border-foreground bg-muted/50"
                          : "hover:border-foreground/30 hover:bg-muted/20"
                        }`}
                      onClick={() => handleSelectTemplate(template.id)}
                    >
                      {selectedTemplate === template.id && (
                        <div className="absolute top-2 right-2 size-5 rounded-full bg-foreground flex items-center justify-center">
                          <Check className="size-3 text-background" />
                        </div>
                      )}

                      <div className="size-10 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                        {template.icon}
                      </div>

                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="text-sm font-medium">{template.name}</span>
                        <span className="text-xs text-muted-foreground line-clamp-1">
                          {template.description}
                        </span>
                        <div className="flex gap-1.5 mt-2">
                          {template.tags.map((tag) => (
                            <span
                              key={tag}
                              className="text-[10px] px-1.5 py-0.5 bg-muted rounded"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <RadioGroupItem value={template.id} className="sr-only" />
                    </div>
                  ))}
                </div>
              </RadioGroup>

              {filteredTemplates.length === 0 && (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  No templates found
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button variant="outline" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button size="sm" disabled={!selectedTemplate} onClick={handleContinue}>
                Continue
                <ChevronRight className="size-4 ml-1" />
              </Button>
            </div>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-lg font-semibold">
                Configure Project
              </DialogTitle>
              <DialogDescription className="text-sm">
                {templates.find((t) => t.id === selectedTemplate)?.name} project
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-4 py-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="project-name" className="text-sm">Project Name</Label>
                <Input
                  id="project-name"
                  placeholder="my-project"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="h-9"
                />
              </div>
            </div>

            <div className="flex justify-between gap-3 pt-4 border-t">
              <Button variant="outline" size="sm" onClick={handleBack}>
                Back
              </Button>
              <Button size="sm" onClick={handleCreateProject}>
                Create Project
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default TemplateSelectionModal;
