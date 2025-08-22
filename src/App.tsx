import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { AuctionCatalog } from "./components/AuctionCatalog";
import { CreateItemForm } from "./components/CreateItemForm";
import { MyItems } from "./components/MyItems";
import { MyBids } from "./components/MyBids";
import { AdminPanel } from "./components/AdminPanel";
import { useState } from "react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"catalog" | "create" | "my-items" | "my-bids">("catalog");

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600">LiveAuction</h1>
          <div className="flex items-center gap-4">
            <Authenticated>
              <nav className="flex gap-4">
                <button
                  onClick={() => setActiveTab("catalog")}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === "catalog" 
                      ? "bg-blue-100 text-blue-700" 
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  Catalog
                </button>
                <button
                  onClick={() => setActiveTab("create")}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === "create" 
                      ? "bg-blue-100 text-blue-700" 
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  Sell Item
                </button>
                <button
                  onClick={() => setActiveTab("my-items")}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === "my-items" 
                      ? "bg-blue-100 text-blue-700" 
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  My Items
                </button>
                <button
                  onClick={() => setActiveTab("my-bids")}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === "my-bids" 
                      ? "bg-blue-100 text-blue-700" 
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  My Bids
                </button>
              </nav>
            </Authenticated>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-6">
        <Content activeTab={activeTab} />
      </main>
      
      <Toaster />
    </div>
  );
}

function Content({ activeTab }: { activeTab: string }) {
  const loggedInUser = useQuery(api.auth.loggedInUser);

  if (loggedInUser === undefined) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <Unauthenticated>
        <div className="max-w-md mx-auto mt-20">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome to LiveAuction</h2>
            <p className="text-gray-600">Sign in to start bidding and selling</p>
          </div>
          <SignInForm />
        </div>
      </Unauthenticated>

      <Authenticated>
        <AdminPanel />
        {activeTab === "catalog" && <AuctionCatalog />}
        {activeTab === "create" && <CreateItemForm />}
        {activeTab === "my-items" && <MyItems />}
        {activeTab === "my-bids" && <MyBids />}
      </Authenticated>
    </div>
  );
}
