"use client";
import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Amount} from "@/components/shopping/item-amount";
import { Trash2, Play, CheckCircle } from "lucide-react";
import { deleteItem, updateItem, fetchVisibleTo } from "@/app/(dashboard)/shopping/actions";


const STATUS_COLORS = {
  to_buy: "bg-blue-100 text-blue-800",
  bought: "bg-green-100 text-green-800",
};

const STATUS_LABELS = {
  to_buy: "To Buy",
  bought: "Bought"
};


export function ItemCard({ item, currentUserId }) {
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [users, setUsers] = useState([]);
  const isCreator = String(item.created_by).trim() === String(currentUserId).trim();
  const [showAmount, setShowAmount] = useState(false);
  let status = item.is_bought ? "bought" : "to_buy";
  async function handleStatusChange(isBought, boughtBy) {
      if (isBought) {
        setShowAmount(true);
      }
    }
    
  async function handleDelete() {
    await deleteItem(item.id);
  }
  useEffect(() => {
      async function loadVisibleUsers() {
        const usersResult = await fetchVisibleTo(item.id);
        if (usersResult.error) {
          console.error(usersResult.error);
          return;
        }
        setUsers(usersResult);
        setSelectedUsers(usersResult.filter(u => u.user_id !== currentUserId));
      }
  
      loadVisibleUsers();
    }, [item.id, item.created_by]);
console.log(selectedUsers);
console.log(item.bought_by)
  return (
    <>
      <Card>
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium text-hive-navy">{item.name}
                </span>
                <Badge className={STATUS_COLORS[status]}>
                  {STATUS_LABELS[status]}
                </Badge>
                <Badge>
                  {item.category}
                </Badge>
              </div>
              {item.quantity > 1 && (
                <span className=" text-hive-slate text-sm ">
                  Quantity: {item.quantity}
                </span>
              )}
              {item.description && (
                <p className="mt-1 text-sm text-hive-slate">{item.description}</p>
              )}
              <p className="mt-1 text-xs text-hive-slate">
                Shared With: {selectedUsers.length > 0 
                      ? selectedUsers.map(u => u.full_name).join(", ") 
                      : "No one"}
              </p>
              <p className="mt-1 text-xs text-hive-slate">
                {item.is_bought
                  ? `Bought by: ${selectedUsers.find(u => u.user_id === item.bought_by)?.full_name || "You"}`
                  : ""}
              </p>
            </div>
            <div className="flex items-center gap-1">
              {item.is_bought === false && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleStatusChange(true, currentUserId)}
                  className="h-8 w-8 text-hive-info"
                  title="Start"
                >
                  <CheckCircle className="h-4 w-4" />
                </Button>
              )}
              {item.is_bought === true && (
                <div
                  variant="ghost"
                  className="h-8 w-8 text-hive-success"
                  title="Complete"
                >
                  
                </div>
              )}
              {isCreator && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleDelete}
                  className="h-8 w-8 text-hive-slate hover:text-hive-danger"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
      {showAmount && (
        <Amount
        open={showAmount}
        onClose={() => setShowAmount(false)}
        item={item}
        userId={currentUserId}
      />
      )
      }
    </>
  );
}
