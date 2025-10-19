import { FileText, Upload, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useRef, useState } from "react";
import { resumeAPI } from "@/lib/api";

export default function ResumeUpload() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [uploadMessage, setUploadMessage] = useState<string>('');

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setSelectedFile(file);
    setSelectedFileName(file ? file.name : null);
    setUploadStatus('idle');
    setUploadMessage('');
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setUploadStatus('idle');
    setUploadMessage('');

    try {
      const response = await resumeAPI.upload(selectedFile);
      console.log('Upload response:', response);
      
      if (response.status === "file upload successful") {
        setUploadStatus('success');
        setUploadMessage('Resume uploaded successfully!');
      } else {
        setUploadStatus('error');
        setUploadMessage('Upload failed. Please try again.');
      }
    } catch (error) {
      setUploadStatus('error');
      setUploadMessage('Failed to upload resume. Please try again.');
      console.error('Upload error:', error);
    } finally {
      setIsUploading(false);
    }
  };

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
            onChange={handleFileChange}
          />
          {selectedFileName && (
            <div className="mt-4 space-y-4">
              <p className="text-sm text-muted-foreground">Selected: {selectedFileName}</p>
              <Button
                onClick={handleUpload}
                disabled={isUploading}
                className="bg-primary hover:bg-primary/90"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    Upload Resume
                  </>
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {uploadStatus !== 'idle' && (
        <Alert className={uploadStatus === 'success' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
          {uploadStatus === 'success' ? (
            <CheckCircle className="h-4 w-4 text-green-600" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-600" />
          )}
          <AlertDescription className={uploadStatus === 'success' ? 'text-green-700' : 'text-red-700'}>
            {uploadMessage}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
