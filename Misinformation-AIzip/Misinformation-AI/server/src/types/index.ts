export interface ClaimVerdict {
  claim: string;
  verdict: "true" | "false" | "mixed" | "unverified";
  confidence: number;
  evidence: string[];
  sources: Array<{ name: string; url: string }>;
}

export interface VerificationResult {
  detectedClaims: string[];
  verdicts: ClaimVerdict[];
  summary: string;
}

export interface ChatResponse {
  reply: string;
  verification: VerificationResult;
}
