export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: number;
  verification?: VerificationResult;
}

export interface VerificationResult {
  detectedClaims: string[];
  verdicts: ClaimVerdict[];
  summary: string;
}

export interface ClaimVerdict {
  claim: string;
  verdict: "true" | "false" | "mixed" | "unverified";
  confidence: number;
  evidence: string[];
  sources: Array<{ name: string; url: string }>;
}
