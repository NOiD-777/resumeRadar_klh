import { Briefcase, Plus, CheckCircle, AlertCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { jobAPI } from "@/lib/api";

interface JobFormData {
  jobRole: string;
  minMarks: number;
  domain: string;
  minExperienceYears: number;
  skills: string[];
  topN: number;
}

export default function JobUpload() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [uploadMessage, setUploadMessage] = useState<string>('');
  const { register, handleSubmit, formState: { errors }, reset } = useForm<JobFormData>();

  const onSubmit = async (data: JobFormData) => {
    setIsSubmitting(true);
    setUploadStatus('idle');
    setUploadMessage('');

    try {
      console.log("Job data:", data);
      const response = await jobAPI.upload(data);
      console.log('Job upload response:', response);
      
      if (response.status === "file upload successful") {
        setUploadStatus('success');
        setUploadMessage('Job posted successfully!');
        reset();
      } else {
        setUploadStatus('error');
        setUploadMessage('Job posting failed. Please try again.');
      }
    } catch (error) {
      console.error("Error posting job:", error);
      setUploadStatus('error');
      setUploadMessage('Failed to post job. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-gradient-hero rounded-2xl p-8 shadow-soft">
        <h1 className="text-4xl font-bold text-foreground mb-2">Job Upload</h1>
        <p className="text-muted-foreground text-lg">
          Create and post new job opportunities
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create Job Posting</CardTitle>
          <CardDescription>
            Fill in the job details to create a new posting
          </CardDescription>
        </CardHeader>
        <CardContent className="py-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="jobRole">Job Role *</Label>
                <Input
                  id="jobRole"
                  placeholder="e.g., Software Engineer, Data Scientist"
                  {...register("jobRole", { required: "Job role is required" })}
                />
                {errors.jobRole && (
                  <p className="text-sm text-destructive">{errors.jobRole.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="minMarks">Minimum Marks *</Label>
                <Input
                  id="minMarks"
                  type="number"
                  placeholder="e.g., 70"
                  {...register("minMarks", { 
                    required: "Minimum marks is required",
                    min: { value: 0, message: "Marks must be 0 or higher" },
                    max: { value: 100, message: "Marks must be 100 or lower" },
                    valueAsNumber: true
                  })}
                />
                {errors.minMarks && (
                  <p className="text-sm text-destructive">{errors.minMarks.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="domain">Domain *</Label>
                <Input
                  id="domain"
                  placeholder="e.g., Technology, Finance, Healthcare"
                  {...register("domain", { required: "Domain is required" })}
                />
                {errors.domain && (
                  <p className="text-sm text-destructive">{errors.domain.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="minExperienceYears">Experience (Years) *</Label>
                <Input
                  id="minExperienceYears"
                  type="number"
                  placeholder="e.g., 2"
                  {...register("minExperienceYears", { 
                    required: "Experience is required",
                    min: { value: 0, message: "Experience must be 0 or higher" },
                    valueAsNumber: true
                  })}
                />
                {errors.minExperienceYears && (
                  <p className="text-sm text-destructive">{errors.minExperienceYears.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="skills">Skills *</Label>
              <Textarea
                id="skills"
                placeholder="List required skills separated by commas (e.g., SQL, Python, Power BI, ETL, Statistics)"
                rows={4}
                {...register("skills", { 
                  required: "Skills are required",
                  setValueAs: (value: string) => value.split(',').map(skill => skill.trim()).filter(skill => skill.length > 0)
                })}
              />
              {errors.skills && (
                <p className="text-sm text-destructive">{errors.skills.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="topN">Number of Applicants to Select *</Label>
              <Input
                id="topN"
                type="number"
                placeholder="e.g., 10"
                {...register("topN", { 
                  required: "Number of applicants is required",
                  min: { value: 1, message: "Must select at least 1 applicant" },
                  max: { value: 100, message: "Cannot select more than 100 applicants" },
                  valueAsNumber: true
                })}
              />
              {errors.topN && (
                <p className="text-sm text-destructive">{errors.topN.message}</p>
              )}
            </div>

            <div className="flex justify-end">
              <Button 
                type="submit" 
                className="bg-primary hover:bg-primary/90"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  "Posting Job..."
                ) : (
                  <>
                    <Plus className="mr-2 h-4 w-4" />
                    Post Job
                  </>
                )}
              </Button>
            </div>
          </form>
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
