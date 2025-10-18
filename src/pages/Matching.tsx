import { Target, Users, FileText, Star, Clock, CheckCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

interface Resume {
  id: string;
  name: string;
  email: string;
  experience: string;
  skills: string[];
  matchScore?: number;
  status: 'pending' | 'matched' | 'rejected';
}

const jobRoles = [
  {
    id: 'fullstack',
    title: 'Full Stack Developer',
    description: 'Frontend and backend development expertise',
    color: 'bg-blue-500'
  },
  {
    id: 'datascientist',
    title: 'Data Scientist',
    description: 'Machine learning and data analysis',
    color: 'bg-green-500'
  },
  {
    id: 'aiengineer',
    title: 'AI Engineer',
    description: 'Artificial intelligence and ML engineering',
    color: 'bg-purple-500'
  }
];

const mockResumes: Record<string, Resume[]> = {
  fullstack: [
    {
      id: '1',
      name: 'John Smith',
      email: 'john.smith@email.com',
      experience: '5 years',
      skills: ['React', 'Node.js', 'Python', 'MongoDB'],
      status: 'pending'
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      email: 'sarah.j@email.com',
      experience: '3 years',
      skills: ['Vue.js', 'Express', 'PostgreSQL', 'AWS'],
      status: 'pending'
    },
    {
      id: '3',
      name: 'Mike Chen',
      email: 'mike.chen@email.com',
      experience: '7 years',
      skills: ['Angular', 'Django', 'MySQL', 'Docker'],
      status: 'pending'
    }
  ],
  datascientist: [
    {
      id: '4',
      name: 'Emily Davis',
      email: 'emily.davis@email.com',
      experience: '4 years',
      skills: ['Python', 'TensorFlow', 'Pandas', 'Scikit-learn'],
      status: 'pending'
    },
    {
      id: '5',
      name: 'Alex Rodriguez',
      email: 'alex.r@email.com',
      experience: '6 years',
      skills: ['R', 'PyTorch', 'NumPy', 'Tableau'],
      status: 'pending'
    }
  ],
  aiengineer: [
    {
      id: '6',
      name: 'David Kim',
      email: 'david.kim@email.com',
      experience: '4 years',
      skills: ['Python', 'TensorFlow', 'Keras', 'OpenAI API'],
      status: 'pending'
    },
    {
      id: '7',
      name: 'Lisa Wang',
      email: 'lisa.wang@email.com',
      experience: '3 years',
      skills: ['PyTorch', 'Computer Vision', 'NLP', 'MLOps'],
      status: 'pending'
    }
  ]
};

export default function Matching() {
  const [matchingInProgress, setMatchingInProgress] = useState<string | null>(null);
  const [resumes, setResumes] = useState<Record<string, Resume[]>>(mockResumes);
  const [matchedCandidates, setMatchedCandidates] = useState<Record<string, Resume[]>>({});

  const handleStartMatching = async (roleId: string) => {
    setMatchingInProgress(roleId);
    
    // Simulate AI matching process
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Generate matched candidates with scores
    const matchedCandidates = resumes[roleId].map(resume => ({
      ...resume,
      matchScore: Math.floor(Math.random() * 40) + 60, // 60-100% match
      status: 'matched' as const
    })).sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0)); // Sort by match score
    
    // Store matched candidates
    setMatchedCandidates(prev => ({
      ...prev,
      [roleId]: matchedCandidates
    }));
    
    setMatchingInProgress(null);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'matched':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'rejected':
        return <Clock className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'matched':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-gradient-hero rounded-2xl p-8 shadow-soft">
        <h1 className="text-4xl font-bold text-foreground mb-2">Candidate Matching</h1>
        <p className="text-muted-foreground text-lg">
          Match candidates with job requirements using AI
        </p>
      </div>

      {/* Job Roles Selection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {jobRoles.map((role) => (
          <Card key={role.id} className="transition-all duration-300 hover:shadow-lg">
            <CardHeader>
              <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${role.color}`}></div>
                <CardTitle className="text-lg">{role.title}</CardTitle>
              </div>
              <CardDescription>{role.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    {resumes[role.id]?.length || 0} candidates
                  </span>
                  {matchedCandidates[role.id] && (
                    <Badge variant="outline" className="bg-green-100 text-green-800">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      {matchedCandidates[role.id].length} matched
                    </Badge>
                  )}
                </div>
                <Button 
                  onClick={() => handleStartMatching(role.id)}
                  disabled={matchingInProgress === role.id}
                  className="w-full bg-primary hover:bg-primary/90"
                >
                  {matchingInProgress === role.id ? (
                    <>
                      <Clock className="mr-2 h-4 w-4 animate-spin" />
                      Matching...
                    </>
                  ) : (
                    <>
                      <Target className="mr-2 h-4 w-4" />
                      Start Matching
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Matched Candidates Display */}
      {Object.keys(matchedCandidates).length > 0 && (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-foreground">Matched Candidates</h2>
          {Object.entries(matchedCandidates).map(([roleId, candidates]) => {
            const role = jobRoles.find(r => r.id === roleId);
            return (
              <Card key={roleId}>
                <CardHeader>
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${role?.color}`}></div>
                    <CardTitle>{role?.title} - Matched Candidates</CardTitle>
                  </div>
                  <CardDescription>
                    {candidates.length} candidates matched for this position
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {candidates.map((candidate, index) => (
                      <Card key={candidate.id} className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <h3 className="font-semibold">{candidate.name}</h3>
                              <Badge className="bg-green-100 text-green-800">
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Matched
                              </Badge>
                              <Badge variant="outline" className="flex items-center">
                                <Star className="w-3 h-3 mr-1" />
                                {candidate.matchScore}% match
                              </Badge>
                              <Badge variant="secondary">
                                Rank #{index + 1}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">{candidate.email}</p>
                            <p className="text-sm text-muted-foreground mb-2">Experience: {candidate.experience}</p>
                            <div className="flex flex-wrap gap-1">
                              {candidate.skills.map((skill, skillIndex) => (
                                <Badge key={skillIndex} variant="secondary" className="text-xs">
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
