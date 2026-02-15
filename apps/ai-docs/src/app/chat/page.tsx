"use client";

import { useChat } from "ai/react";
import { Button, Input, Card, CardContent, ScrollArea } from "@repo/ui";
import { Send, Bot, User, Loader2 } from "lucide-react";
import AppLayout from "@/components/app-layout";

export default function ChatPage() {
  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
    api: "/api/query",
  });

  return (
    <AppLayout>
      <div className="flex flex-col h-screen">
        <div className="border-b p-4">
          <h1 className="text-xl font-bold">Chat with Documents</h1>
        </div>

        <ScrollArea className="flex-1 p-4">
          <div className="max-w-3xl mx-auto space-y-4">
            {messages.length === 0 && (
              <div className="flex items-center justify-center h-[60vh] text-muted-foreground">
                <div className="text-center">
                  <Bot className="mx-auto h-12 w-12 mb-4 opacity-50" />
                  <p className="text-lg font-medium">Ask a question about your documents</p>
                  <p className="text-sm mt-1">
                    Upload documents first, then ask anything about them.
                  </p>
                </div>
              </div>
            )}
            {messages.map((message) => (
              <Card key={message.id} className={message.role === "user" ? "ml-12" : "mr-12"}>
                <CardContent className="flex gap-3 pt-4">
                  <div className="flex-shrink-0 mt-1">
                    {message.role === "user" ? (
                      <User className="h-5 w-5" />
                    ) : (
                      <Bot className="h-5 w-5" />
                    )}
                  </div>
                  <div className="prose prose-sm max-w-none">
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
            {isLoading && (
              <Card className="mr-12">
                <CardContent className="flex gap-3 pt-4">
                  <Bot className="h-5 w-5 flex-shrink-0 mt-1" />
                  <Loader2 className="h-4 w-4 animate-spin" />
                </CardContent>
              </Card>
            )}
          </div>
        </ScrollArea>

        <div className="border-t p-4">
          <form onSubmit={handleSubmit} className="flex gap-2 max-w-3xl mx-auto">
            <Input
              value={input}
              onChange={handleInputChange}
              placeholder="Ask about your documents..."
              disabled={isLoading}
              className="flex-1"
            />
            <Button type="submit" disabled={isLoading || !input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
