"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen } from 'lucide-react';
export function TagDetails({ tags, userId, onDeleteTag }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      
      <DialogTrigger asChild>
        <Button className="bg-hive-honey text-white hover:bg-hive-amber mt-3">
            <BookOpen className="mr-2 h-4 w-4" />
          View Tags
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-hive-navy">
            Tags
          </DialogTitle>
        </DialogHeader>

        <Card className="w-full">
          <CardContent>

            <div className="flex flex-col items-center w-full max-h-[250px] overflow-y-auto">
              {tags.length === 0 ? (
                <div className="text-xs mt-2 px-6 py-3 bg-hive-danger text-white rounded-4xl">
                  No tags yet
                </div>
              ) : (
                tags.map((tag) => (
                  <Badge
                    key={tag.id}
                    className="mt-3 px-6 py-2 text-white rounded-4xl w-[95%] flex justify-between items-center"
                    style={{ backgroundColor: tag.colour }}
                  >
                    {tag.name}

                    {userId === tag.created_by && (
                      <button
                        className="ml-4 bg-transparent hover:text-hive-danger"
                        onClick={async (e) => {
                          e.stopPropagation();
                          await onDeleteTag(tag);
                        }}
                      >
                        <Trash2 className="h-4 w-4 p-0" />
                      </button>
                    )}
                  </Badge>
                ))
              )}
            </div>

          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
}