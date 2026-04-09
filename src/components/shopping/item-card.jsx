"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Trash2,  CheckCircle } from "lucide-react";

const STATUS_COLORS = {
  to_buy: "bg-blue-100 text-blue-800",
  bought: "bg-green-100 text-green-800",
};

const STATUS_LABELS = {
  to_buy: "To Buy",
  bought: "Bought"
};


export function ItemCard({ item, currentUserId }) {
  const isCreator = item.created_by === currentUserId;
  async function handleStatusChange(isBought, boughtBy) {
      await updateItem(item.id, { is_bought: isBought, bought_by:  boughtBy});
    }
  async function handleDelete() {
    await deleteItem(item.id);
  }

  return (
    <Card>
      <CardContent className="p-4">
        
      </CardContent>
    </Card>
  );
}
