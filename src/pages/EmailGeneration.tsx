import { Send, Users, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useState, useEffect, useMemo } from "react";
import { matchingAPI } from "@/lib/api";

interface MatchingResponse {
  fileName?: string;
  candidate_name: string | null;
  confidence_score: number | null;
  // If your API ever returns email, we’ll use it:
  email?: string | null;
}

interface MatchedCandidate {
  id: string;
  name: string;
  email: string;
  confidence_score: number;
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

export default function EmailGeneration() {
  const [positions, setPositions] = useState<AvailablePosition[]>([]);
  const [selectedPosition, setSelectedPosition] = useState<string>("");
  const [isLoadingPositions, setIsLoadingPositions] = useState(true);

  const [candidates, setCandidates] = useState<MatchedCandidate[]>([]);
  const [isLoadingCandidates, setIsLoadingCandidates] = useState(false);

  const [isSending, setIsSending] = useState(false);
  const [emailStatus, setEmailStatus] = useState<string>("");
  const [error, setError] = useState<string>("");

  // 1) Fetch available positions (so we know each position's topN + jobRole)
  useEffect(() => {
    const fetchPositions = async () => {
      try {
        setIsLoadingPositions(true);
        setError("");
        const response = await matchingAPI.getAvailablePositions();

        let positionsArray: AvailablePosition[] = [];
        if (Array.isArray(response)) {
          positionsArray = response as AvailablePosition[];
        } else if (response?._id && response?.body) {
          positionsArray = [response as AvailablePosition];
        } else if (response?.data || response?.positions || response?.results) {
          positionsArray =
            (response.data ||
              response.positions ||
              response.results) as AvailablePosition[];
        }

        setPositions(positionsArray ?? []);
      } catch (e) {
        console.error(e);
        setError("Failed to load available positions. Please try again.");
      } finally {
        setIsLoadingPositions(false);
      }
    };

    fetchPositions();
  }, []);

  // Helper: get selected position object
  const selectedPositionData = useMemo(
    () => positions.find((p) => p._id === selectedPosition),
    [positions, selectedPosition]
  );

  // 2) When a position is selected, call the same matching API used on the Matching page,
  //    then keep only the top N and store with emails.
  const loadTopNCandidates = async (position: AvailablePosition) => {
    try {
      setIsLoadingCandidates(true);
      setError("");
      setEmailStatus("");

      const { jobRole, topN } = position.body;

      // Use the same API as Matching page
      const matchingResponse: MatchingResponse[] = await matchingAPI.startMatching(
        jobRole
      );

      // Filter valid rows and sort by confidence desc
      const sortedValid = (matchingResponse || [])
        .filter(
          (c) => c.candidate_name !== null && c.confidence_score !== null
        )
        .sort(
          (a, b) =>
            (b.confidence_score ?? 0) - (a.confidence_score ?? 0)
        );

      // Helper to synthesize an email if API doesn't return one
      const synthesizeEmail = (name: string) =>
        `${name.toLowerCase().replace(/\s+/g, ".")}@email.com`;

      // Keep topN and normalize shape
      const topCandidates: MatchedCandidate[] = sortedValid
        .slice(0, topN)
        .map((c, idx) => {
          const name = c.candidate_name as string;
          const email =
            (c as any).email && typeof (c as any).email === "string"
              ? ((c as any).email as string)
              : synthesizeEmail(name);

          return {
            id: `candidate-${idx}`,
            name,
            email,
            confidence_score: c.confidence_score as number,
          };
        });

      setCandidates(topCandidates);
    } catch (e) {
      console.error(e);
      setError("Failed to load matched candidates. Please try again.");
      setCandidates([]);
    } finally {
      setIsLoadingCandidates(false);
    }
  };

  const handleSelectPosition = async (positionId: string) => {
    setSelectedPosition(positionId);
    const pos = positions.find((p) => p._id === positionId);
    if (pos) {
      await loadTopNCandidates(pos);
    } else {
      setCandidates([]);
    }
  };

  // 3) Send emails to the *top N* candidates we just loaded
  const handleSendEmails = async () => {
    if (!selectedPositionData) {
      setError("Please select a position first");
      return;
    }
    if (candidates.length === 0) {
      setError("No candidates available to email for this position");
      return;
    }

    try {
      setIsSending(true);
      setError("");
      setEmailStatus("");

      const candidateEmails = candidates.map((c) => c.email);
      const response = await matchingAPI.sendCandidateEmails(candidateEmails);
      console.log("Email API response:", response);

      setEmailStatus(
        `Successfully sent emails to top ${candidates.length} candidates for ${selectedPositionData.body.jobRole}!`
      );
    } catch (e) {
      console.error(e);
      setError("Failed to send emails. Please try again.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-gradient-hero rounded-2xl p-8 shadow-soft">
        <h1 className="text-4xl font-bold text-foreground mb-2">Email Generation</h1>
        <p className="text-muted-foreground text-lg">
          Generate personalized recruitment emails with AI (Top-N from Matching API)
        </p>
      </div>

      {/* Error */}
      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-700">{error}</AlertDescription>
        </Alert>
      )}

      {/* Success */}
      {emailStatus && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-700">{emailStatus}</AlertDescription>
        </Alert>
      )}

      {/* Positions */}
      <Card>
        <CardHeader>
          <CardTitle>Select Position</CardTitle>
          <CardDescription>
            Choose a position — we’ll fetch its Top-N matched candidates via the Matching API
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingPositions ? (
            <div className="flex items-center space-x-3 py-4">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Loading positions…</span>
            </div>
          ) : positions.length === 0 ? (
            <p className="text-muted-foreground">No available positions found.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {positions.map((position) => (
                <Card
                  key={position._id}
                  className={`cursor-pointer transition-all duration-200 ${
                    selectedPosition === position._id
                      ? "ring-2 ring-primary bg-primary/5"
                      : "hover:shadow-md"
                  }`}
                  onClick={() => handleSelectPosition(position._id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold">
                          {position.body.jobRole}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          Top {position.body.topN} candidates • {position.body.domain}
                        </p>
                      </div>
                      <Badge variant="outline" className="bg-blue-100 text-blue-800">
                        <Users className="w-3 h-3 mr-1" />
                        Top {position.body.topN}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Selected position — Top N candidates */}
      {selectedPositionData && (
        <Card>
          <CardHeader>
            <CardTitle>
              Top {selectedPositionData.body.topN} Candidates —{" "}
              {selectedPositionData.body.jobRole}
            </CardTitle>
            <CardDescription>
              Pulled via matchingAPI.startMatching("{selectedPositionData.body.jobRole}")
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingCandidates ? (
              <div className="flex items-center space-x-3 py-4">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Fetching matched candidates…</span>
              </div>
            ) : candidates.length === 0 ? (
              <p className="text-muted-foreground">No candidates found.</p>
            ) : (
              <>
                <div className="space-y-3 mb-6">
                  {candidates.map((candidate, index) => (
                    <div
                      key={candidate.id}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div className="flex items-center space-x-3">
                        <Badge variant="secondary">#{index + 1}</Badge>
                        <div>
                          <h4 className="font-medium">{candidate.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            {candidate.email}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline" className="bg-green-100 text-green-800">
                        {candidate.confidence_score}%
                      </Badge>
                    </div>
                  ))}
                </div>

                <Button
                  onClick={handleSendEmails}
                  disabled={isSending || candidates.length === 0}
                  className="w-full bg-primary hover:bg-primary/90"
                >
                  {isSending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending Emails…
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      Send Emails to Top {candidates.length}
                    </>
                  )}
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}