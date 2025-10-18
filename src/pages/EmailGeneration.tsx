import { Mail, Send } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function EmailGeneration() {
  return (
    <div className="space-y-8">
      <div className="bg-gradient-hero rounded-2xl p-8 shadow-soft">
        <h1 className="text-4xl font-bold text-foreground mb-2">Email Generation</h1>
        <p className="text-muted-foreground text-lg">
          Generate personalized recruitment emails with AI
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Generate Email</CardTitle>
          <CardDescription>
            Create professional recruitment emails automatically
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="w-32 h-32 rounded-full bg-muted flex items-center justify-center mb-6">
            <Mail className="w-16 h-16 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground mb-4">Use AI to craft personalized emails for candidates</p>
          <Button className="bg-primary hover:bg-primary/90">
            <Send className="mr-2 h-4 w-4" />
            Create Email
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
