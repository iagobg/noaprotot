import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";
import { toast } from "sonner";

export function AdminPanel() {
  const [isSeeding, setIsSeeding] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const loggedInUser = useQuery(api.auth.loggedInUser);
  
  const seedDatabase = useMutation(api.admin.seedDatabase);
  const clearDatabase = useMutation(api.admin.clearDatabase);
  
  if (!loggedInUser) return null;
  
  const handleSeed = async () => {
    setIsSeeding(true);
    try {
      const result = await seedDatabase({ userId: loggedInUser._id });
      toast.success(result.message);
    } catch (error: any) {
      toast.error(error.message || "Failed to seed database");
    } finally {
      setIsSeeding(false);
    }
  };
  
  const handleClear = async () => {
    if (!confirm("Are you sure you want to clear all auction data? This cannot be undone.")) {
      return;
    }
    
    setIsClearing(true);
    try {
      const result = await clearDatabase();
      toast.success(result.message);
    } catch (error: any) {
      toast.error(error.message || "Failed to clear database");
    } finally {
      setIsClearing(false);
    }
  };
  
  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
      <h3 className="text-lg font-semibold text-yellow-800 mb-3">Admin Panel (Testing)</h3>
      <div className="flex gap-3">
        <button
          onClick={handleSeed}
          disabled={isSeeding}
          className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isSeeding ? "Seeding..." : "Seed Sample Data"}
        </button>
        <button
          onClick={handleClear}
          disabled={isClearing}
          className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isClearing ? "Clearing..." : "Clear All Data"}
        </button>
      </div>
      <p className="text-sm text-yellow-700 mt-2">
        Use these buttons to populate the database with sample auction items for testing.
      </p>
    </div>
  );
}
