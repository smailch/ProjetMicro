import React from "react";

export const Header: React.FC = () => {
  return (
    <header className="border-b border-border bg-background">
      <div className="px-6 py-4">
        <h1 className="text-2xl font-bold text-foreground">
          Tickets IT - AI Dashboard
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage and prioritize support tickets with AI assistance
        </p>
      </div>
    </header>
  );
};
