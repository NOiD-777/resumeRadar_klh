import { Target, Users, FileText, Star, Clock, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { useState, useEffect } from "react";
import { matchingAPI } from "@/lib/api";

interface Resume {
  id: string;
  name: string;
  email: string;
  experience: string;
  skills: string[];
  matchScore?: number;
  status: 'pending' | 'matched' | 'rejected';
}

interface MatchingResponse {
  fileName: string;
  candidate_name: string | null;
  confidence_score: number | null;
}

interface MatchedCandidate extends Resume {
  confidence_score: number;
  matchScore: number;
}

interface AvailablePosition {
  _id: string;
  body: {
    jobRole: string;
    domain: string;
    minExperienceYears: number;
    minMarks: number;
    skills: string[];
    topN: number;
  };
}

interface JobRole {
  id: string;
  title: string;
  description: string;
  color: string;
}

// Generate job roles based on API response
const generateJobRoles = (positions: AvailablePosition[]): JobRole[] => {
  console.log('generateJobRoles called with positions:', positions);
  
  // Ensure positions is an array
  const positionsArray = Array.isArray(positions) ? positions : [];
  console.log('Processing', positionsArray.length, 'positions');
  
  return positionsArray.map((position, index) => {
    console.log(`Processing position ${index}:`, position);
    const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-orange-500', 'bg-pink-500', 'bg-indigo-500'];
    
    // Handle the actual job data structure from your API
    if (position._id && position.body) {
      const jobData = position.body;
      const jobRole = {
        id: position._id,
        title: jobData.jobRole || `Position ${index + 1}`,
        description: `${jobData.domain} • ${jobData.minExperienceYears}+ years • ${jobData.minMarks}% marks • Top ${jobData.topN} candidates`,
        color: colors[index % colors.length]
      };
      console.log(`Generated job role ${index}:`, jobRole);
      return jobRole;
    }
    
    // Fallback for other structures
    const fallbackRole = {
      id: `position-${index}`,
      title: `Available Position ${index + 1}`,
      description: `Position ${index + 1}`,
      color: colors[index % colors.length]
    };
    console.log(`Generated fallback role ${index}:`, fallbackRole);
    return fallbackRole;
  });
};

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
  const [matchedCandidates, setMatchedCandidates] = useState<Record<string, MatchedCandidate[]>>({});
  const [availablePositions, setAvailablePositions] = useState<AvailablePosition[]>([]);
  const [jobRoles, setJobRoles] = useState<JobRole[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [matchingError, setMatchingError] = useState<string>('');
  const [matchingSuccess, setMatchingSuccess] = useState<string>('');

  // Fetch available positions on component mount
  useEffect(() => {
    const fetchAvailablePositions = async () => {
      try {
        setIsLoading(true);
        setError('');
        const response = await matchingAPI.getAvailablePositions();
        console.log('=== API RESPONSE DEBUG ===');
        console.log('Full response:', JSON.stringify(response, null, 2));
        console.log('Response type:', typeof response);
        console.log('Is array:', Array.isArray(response));
        console.log('Response length:', response?.length || 'N/A');
        
        // Handle the response structure - it should be an array of job objects
        let positions = [];
        
        if (response && typeof response === 'object') {
          console.log('Response is object, keys:', Object.keys(response));
          
          if (Array.isArray(response)) {
            // Response is already an array of job postings
            console.log('Response is array with', response.length, 'items');
            positions = response;
          } else if (response._id && response.body) {
            // Single job posting (convert to array)
            console.log('Found single job posting, converting to array');
            positions = [response];
          } else {
            // Try to find array in common properties
            positions = response.data || response.positions || response.results || [];
          }
        }
        
        console.log('Final positions array:', positions);
        console.log('Positions length:', positions.length);
        
        setAvailablePositions(positions);
        const generatedJobRoles = generateJobRoles(positions);
        console.log('Generated job roles:', generatedJobRoles);
        setJobRoles(generatedJobRoles);
      } catch (err) {
        console.error('Error fetching available positions:', err);
        setError('Failed to load available positions. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAvailablePositions();
  }, []);

  const handleStartMatching = async (roleId: string) => {
    setMatchingInProgress(roleId);
    setMatchingError('');
    setMatchingSuccess('');
    
    try {
      // Find the job data for this role
      const jobRole = jobRoles.find(role => role.id === roleId);
      const position = availablePositions.find(pos => pos._id === roleId);
      
      if (!position || !position.body) {
        console.error('Job position not found for role:', roleId);
        setMatchingError('Job position not found. Please try again.');
        setMatchingInProgress(null);
        return;
      }
      
      console.log('Starting matching for job role:', position.body.jobRole);
      console.log('Job requirements - Top N candidates needed:', position.body.topN);
      
      // Call the matching API with the job role
      const matchingResponse = await matchingAPI.startMatching(position.body.jobRole);
      console.log('Matching API response:', matchingResponse);
      
      // Process the actual API response
      const processedCandidates: MatchedCandidate[] = matchingResponse
        .filter((candidate: MatchingResponse) => 
          candidate.candidate_name !== null && 
          candidate.confidence_score !== null
        )
        .map((candidate: MatchingResponse, index: number) => ({
          id: `candidate-${index}`,
          name: candidate.candidate_name!,
          email: `${candidate.candidate_name!.toLowerCase().replace(/\s+/g, '.')}@email.com`,
          experience: 'N/A',
          skills: [],
          confidence_score: candidate.confidence_score!,
          matchScore: candidate.confidence_score!,
          status: 'matched' as const
        }))
        .sort((a, b) => b.confidence_score - a.confidence_score) // Sort by confidence score descending
        .slice(0, position.body.topN); // Limit to top N candidates as specified in job description
      
      console.log(`Filtered to top ${processedCandidates.length} candidates (topN: ${position.body.topN})`);
      console.log('Final candidates:', processedCandidates);
      
      // Store matched candidates
      setMatchedCandidates(prev => ({
        ...prev,
        [roleId]: processedCandidates
      }));
      
      const totalCandidates = matchingResponse.filter(c => c.candidate_name !== null && c.confidence_score !== null).length;
      setMatchingSuccess(`Successfully matched ${processedCandidates.length} top candidates (out of ${totalCandidates} total) for ${position.body.jobRole} position! You can now send emails to these candidates from the Email Generation page.`);
      
    } catch (error) {
      console.error('Error during matching process:', error);
      setMatchingError('Failed to start matching process. Please try again.');
    } finally {
      setMatchingInProgress(null);
    }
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

      {/* Loading State */}
      {isLoading && (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="flex items-center space-x-3">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span>Loading available positions...</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error State */}
      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-700">
            {error}
          </AlertDescription>
        </Alert>
      )}

      {/* Matching Success State */}
      {matchingSuccess && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-700">
            {matchingSuccess}
          </AlertDescription>
        </Alert>
      )}

      {/* Matching Error State */}
      {matchingError && (
        <Alert className="border-red-200 bg-red-50">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-700">
            {matchingError}
          </AlertDescription>
        </Alert>
      )}


      

      {/* Job Roles Selection */}
      {!isLoading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {jobRoles.length === 0 ? (
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <div className="text-center">
                  <p className="text-muted-foreground">No available positions found</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Make sure you have posted some jobs first
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            jobRoles.map((role) => (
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
        ))
          )}
        </div>
      )}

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
                    Top {candidates.length} candidates matched for this position
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {candidates.map((candidate, index) => (
                      <Card key={candidate.id} className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-3">
                              <h3 className="font-semibold text-lg">{candidate.name}</h3>
                              <Badge className="bg-green-100 text-green-800">
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Matched
                              </Badge>
                              <Badge variant="secondary">
                                Rank #{index + 1}
                              </Badge>
                            </div>
                            
                            {/* Confidence Score with Progress Bar */}
                            <div className="space-y-2 mb-3">
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-muted-foreground">
                                  Confidence Score
                                </span>
                                <span className="text-sm font-bold">
                                  {candidate.confidence_score}%
                                </span>
                              </div>
                              <Progress 
                                value={candidate.confidence_score} 
                                className="w-full h-2"
                              />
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
