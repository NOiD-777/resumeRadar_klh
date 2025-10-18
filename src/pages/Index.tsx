import { Link } from "react-router-dom";
import { FileText, Briefcase, Target, Mail, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    icon: FileText,
    title: "Resume Upload",
    description: "Upload and process candidate resumes with AI-powered extraction",
    href: "/resume",
  },
  {
    icon: Briefcase,
    title: "Job Upload",
    description: "Post job descriptions and manage your openings efficiently",
    href: "/job",
  },
  {
    icon: Target,
    title: "Candidate Matching",
    description: "AI-powered matching between candidates and job requirements",
    href: "/matching",
  },
  {
    icon: Mail,
    title: "Email Generation",
    description: "Generate personalized recruitment emails automatically",
    href: "/email",
  },
];

const Index = () => {
  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <div className="bg-gradient-hero rounded-2xl p-12 shadow-glow text-center">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-5xl font-bold text-foreground mb-4">
            Resume Radar
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Streamline your hiring process with AI-powered tools for resume analysis, 
            candidate matching, and automated communications
          </p>
          <div className="flex gap-4 justify-center">
            <Link to="/resume">
              <Button size="lg" className="bg-primary hover:bg-primary/90 shadow-glow">
                Get Started
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div>
        <h2 className="text-3xl font-bold text-center mb-8">Features</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Link key={feature.title} to={feature.href}>
                <Card className="h-full hover:shadow-soft transition-all duration-300 hover:border-primary/20 cursor-pointer group">
                  <CardHeader>
                    <div className="w-12 h-12 rounded-lg bg-gradient-primary flex items-center justify-center mb-4 group-hover:shadow-glow transition-all duration-300">
                      <Icon className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <CardTitle>{feature.title}</CardTitle>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center text-sm text-primary group-hover:translate-x-1 transition-transform duration-300">
                      Learn more
                      <ArrowRight className="ml-1 h-4 w-4" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Index;
