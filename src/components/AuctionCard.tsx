import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Id } from "../../convex/_generated/dataModel";

interface AuctionCardProps {
  item: {
    _id: Id<"items">;
    title: string;
    description: string;
    lastBidValue: number;
    status: "draft" | "live" | "ended";
    expiringAt: number;
    category: string;
  };
}

export function AuctionCard({ item }: AuctionCardProps) {
  const [bidAmount, setBidAmount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState("");
  
  // Real-time subscription for this item
  const liveData = useQuery(api.realtime.subscribeToItem, { itemId: item._id });
  const placeBid = useMutation(api.bids.placeBid);
  
  // Use live data if available, fallback to prop data
  const currentData = liveData || item;
  
  // Update time left every second
  useEffect(() => {
    const updateTimeLeft = () => {
      const now = Date.now();
      const remaining = currentData.expiringAt - now;
      
      if (remaining <= 0) {
        setTimeLeft("Ended");
        return;
      }
      
      const hours = Math.floor(remaining / (1000 * 60 * 60));
      const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((remaining % (1000 * 60)) / 1000);
      
      if (hours > 0) {
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
      } else if (minutes > 0) {
        setTimeLeft(`${minutes}m ${seconds}s`);
      } else {
        setTimeLeft(`${seconds}s`);
      }
    };
    
    updateTimeLeft();
    const interval = setInterval(updateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, [currentData.expiringAt]);
  
  const handleBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bidAmount || isSubmitting) return;
    
    const amount = parseFloat(bidAmount);
    const minBid = Math.min((currentData.lastBidValue / 100) + 1,currentData.lastBidValue/100*1.05);
    
    if (isNaN(amount)) {
      toast.error("Please enter a valid bid amount");
      return;
    }
    
    if (amount < minBid) {
      toast.error(`Bid must be at least ${minBid.toFixed(2)}`);
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const clientBidId = `${Date.now()}-${Math.random()}`;
      const result = await placeBid({
        itemId: item._id,
        amount,
        clientBidId,
      });
      
      if (result.success) {
        toast.success(result.message);
        setBidAmount("");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to place bid");
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const isLive = currentData.status === "live" && Date.now() < currentData.expiringAt;
  const nextBid = Math.min(
  currentData.lastBidValue/100 * 1.05, 
  currentData.lastBidValue/100 + 1
);

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200">
      <div className="p-6">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">{item.title}</h3>
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
            isLive 
              ? "bg-green-100 text-green-700" 
              : "bg-gray-100 text-gray-600"
          }`}>
            {isLive ? "LIVE" : "ENDED"}
          </span>
        </div>
        
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{item.description}</p>
        
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">Current Bid:</span>
            <span className="text-xl font-bold text-blue-600">
              ${(currentData.lastBidValue / 100).toFixed(2)}
            </span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">Time Left:</span>
            <span className={`text-sm font-medium ${
              timeLeft === "Ended" ? "text-gray-500" : "text-red-600"
            }`}>
              {timeLeft}
            </span>
          </div>
          
          {isLive && (
            <form onSubmit={handleBid} className="mt-4">
              <div className="flex gap-2">
                <input
                  type="number"
                  step="0.01"
                  defaultValue={currentData.lastBidValue/100}
                  onChange={(e) => setBidAmount(e.target.value)}
                  placeholder={`Min: ${(nextBid).toFixed(2)}`}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={isSubmitting}
                />
                <button
                  type="submit"
                  disabled={isSubmitting || !bidAmount || Number(bidAmount) < nextBid}
                  className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isSubmitting ? "..." : "Bid"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
