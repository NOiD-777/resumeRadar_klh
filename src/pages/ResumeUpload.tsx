import { FileText, Upload } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRef, useState } from "react";

export default function ResumeUpload() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  return (
    <div className="space-y-8">
      <div className="bg-gradient-hero rounded-2xl p-8 shadow-soft">
        <h1 className="text-4xl font-bold text-foreground mb-2">Resume Upload</h1>
        <p className="text-muted-foreground text-lg">
          Upload and process candidate resumes
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upload Resume</CardTitle>
          <CardDescription>
            Upload a candidate's resume in PDF or DOCX format
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="w-32 h-32 rounded-full bg-muted flex items-center justify-center mb-6">
            <FileText className="w-16 h-16 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground mb-4">Drag and drop a resume file here, or click to browse</p>
          <Button
            className="bg-primary hover:bg-primary/90"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="mr-2 h-4 w-4" />
            Choose File
          </Button>
          <Input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0] || null;
              setSelectedFileName(file ? file.name : null);
            }}
          />
          {selectedFileName && (
            <p className="text-sm text-muted-foreground mt-3">Selected: {selectedFileName}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
