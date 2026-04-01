"use client";

import React from "react";
import { X, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  PriorizeResponse,
  ConsensusResponse,
  ConsensusAndSaveResponse,
  PriorizeAndSaveResponse,
} from "@/types/ticket";

type AiResult =
  | PriorizeResponse
  | PriorizeAndSaveResponse
  | ConsensusResponse
  | ConsensusAndSaveResponse
  | null;

interface AiResultPanelProps {
  result: AiResult;
  type?: "prioritize" | "prioritize-and-save" | "consensus";
  onClose: () => void;
}

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case "HAUTE":
      return "bg-red-100 text-red-800 border-red-300";
    case "MOYENNE":
      return "bg-yellow-100 text-yellow-800 border-yellow-300";
    case "BASSE":
      return "bg-green-100 text-green-800 border-green-300";
    default:
      return "bg-gray-100 text-gray-800 border-gray-300";
  }
};

const isConsensusResponse = (
  result: AiResult
): result is ConsensusResponse | ConsensusAndSaveResponse => {
  return result !== null && "hf" in result && "gemini" in result;
};

export const AiResultPanel: React.FC<AiResultPanelProps> = ({
  result,
  type,
  onClose,
}) => {
  if (!result) return null;

  const isConsensus = isConsensusResponse(result);

  return (
    <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
        <div>
          <CardTitle className="text-lg">AI Result</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            {isConsensus ? "Consensus Analysis" : "Priority Recommendation"}
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="h-6 w-6 p-0"
        >
          <X className="w-4 h-4" />
        </Button>
      </CardHeader>

      <CardContent className="space-y-4">
        <div>
          <p className="text-sm font-medium text-foreground mb-2">
            Recommended Priority:
          </p>
          <div
            className={`inline-block px-3 py-1 rounded-full border font-semibold ${getPriorityColor(
              result.priority
            )}`}
          >
            {result.priority}
          </div>
        </div>

        {isConsensus && (
          <div className="space-y-3">
            <div className="border-t border-blue-200 pt-3">
              <p className="text-sm font-medium text-foreground mb-3">
                Provider Analysis:
              </p>

              <div className="space-y-2">
                <div className="bg-white rounded p-3 border border-blue-100">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        HuggingFace
                      </p>
                      {result.hf.ok ? (
                        <p className="text-xs text-green-600 mt-1">
                          ✓ Priority: {result.hf.priority}
                        </p>
                      ) : (
                        <p className="text-xs text-red-600 mt-1">
                          ✗ Error: {result.hf.error}
                        </p>
                      )}
                    </div>
                    <div
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        result.hf.ok
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {result.hf.ok ? "OK" : "FAILED"}
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded p-3 border border-blue-100">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        Google Gemini
                      </p>
                      {result.gemini.ok ? (
                        <p className="text-xs text-green-600 mt-1">
                          ✓ Priority: {result.gemini.priority}
                        </p>
                      ) : (
                        <p className="text-xs text-red-600 mt-1">
                          ✗ Error: {result.gemini.error}
                        </p>
                      )}
                    </div>
                    <div
                      className={`px-2 py-1 rounded text-xs font-semibold flex items-center gap-1 ${
                        result.gemini.ok
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {!result.gemini.ok && (
                        <AlertCircle className="w-3 h-3" />
                      )}
                      {result.gemini.ok ? "OK" : "WARN"}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {type && (
          <div className="text-xs text-muted-foreground border-t border-blue-200 pt-3">
            Operation: {type.replace(/-/g, " ")}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
