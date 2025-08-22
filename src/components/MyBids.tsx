import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function MyBids() {
  const result = useQuery(api.bids.myBids, {
    paginationOpts: { numItems: 20, cursor: null },
  });

  if (!result) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">My Bids</h2>
      
      {result.page.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-500">You haven't placed any bids yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {result.page.map((bid) => (
            <div key={bid._id} className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {bid.item?.title || "Unknown Item"}
                  </h3>
                  <div className="flex gap-6 text-sm">
                    <span className="text-gray-500">
                      Your Bid: <span className="font-medium text-blue-600">
                        ${(bid.amount / 100).toFixed(2)}
                      </span>
                    </span>
                    <span className="text-gray-500">
                      Placed: <span className="font-medium">
                        {new Date(bid._creationTime).toLocaleString()}
                      </span>
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                    bid.item?.status === "live" 
                      ? "bg-green-100 text-green-700" 
                      : bid.item?.status === "ended"
                      ? "bg-gray-100 text-gray-600"
                      : "bg-yellow-100 text-yellow-700"
                  }`}>
                    {bid.item?.status?.toUpperCase() || "UNKNOWN"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
