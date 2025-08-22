import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { AuctionCard } from "./AuctionCard";
import { useState, useMemo } from "react";

export function AuctionCatalog() {
  const [status, setStatus] = useState<"live" | "ended">("live");
  
  const catalogData = useQuery(api.items.list, {
    paginationOpts: { numItems: 100, cursor: null },
    status,
  });
  
  const itemIds = useMemo(
    () => (catalogData ? catalogData.page.map((i) => i._id) : []),
    [catalogData]
  );

  const liveUpdates = useQuery(api.realtime.subscribeToItems, { itemIds });

  const mergedItems = useMemo(() => {
    if (!catalogData) return [];
    return catalogData.page.map((item) => {
      const patch = liveUpdates?.find((u) => u && u._id === item._id);
      return patch ? { ...item, ...patch } : item;
    });
  }, [catalogData, liveUpdates]);


  if (!catalogData) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Auction Catalog</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setStatus("live")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              status === "live"
                ? "bg-green-100 text-green-700 border border-green-200"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            Live Auctions
          </button>
          <button
            onClick={() => setStatus("ended")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              status === "ended"
                ? "bg-gray-100 text-gray-700 border border-gray-200"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            Ended Auctions
          </button>
        </div>
      </div>

      {mergedItems.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-500">No {status} auctions found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mergedItems.map((item) => (
            <AuctionCard key={item._id} item={item}/>
          ))}
        </div>
      )}
    </div>
  );
}
