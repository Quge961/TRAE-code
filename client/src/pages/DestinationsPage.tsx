import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, MapPin, Search } from "lucide-react";
import { Link, useSearch } from "wouter";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { useState, useMemo } from "react";

export default function DestinationsPage() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const category = params.get("category");
  const query = params.get("q");

  const [searchQuery, setSearchQuery] = useState(query || "");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    category || null
  );

  const categories = [
    { name: "全部", value: null },
    { name: "海滩", value: "beach" },
    { name: "山地", value: "mountain" },
    { name: "城市", value: "city" },
    { name: "文化", value: "culture" },
    { name: "冒险", value: "adventure" },
    { name: "自然", value: "nature" },
  ];

  // Fetch data based on selected filters
  const { data: searchResults, isLoading: searchLoading } =
    trpc.destinations.search.useQuery(
      { query: searchQuery, limit: 24 },
      { enabled: searchQuery.length > 0 }
    );

  const { data: categoryResults, isLoading: categoryLoading } =
    trpc.destinations.byCategory.useQuery(
      { category: selectedCategory as any, limit: 24 },
      { enabled: selectedCategory !== null }
    );

  const { data: allDestinations, isLoading: allLoading } =
    trpc.destinations.list.useQuery({ limit: 24, offset: 0 });

  // Determine which data to display
  const destinations = useMemo(() => {
    if (searchQuery) return searchResults;
    if (selectedCategory) return categoryResults;
    return allDestinations;
  }, [searchQuery, selectedCategory, searchResults, categoryResults, allDestinations]);

  const isLoading = searchLoading || categoryLoading || allLoading;

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-neutral-900">
      <Navigation />

      {/* Header */}
      <section className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-neutral-800 dark:to-neutral-900 py-12">
        <div className="container">
          <h1 className="text-4xl font-bold mb-4">发现目的地</h1>
          <p className="text-neutral-600 dark:text-neutral-400 text-lg">
            浏览全球最美的旅游目的地，开启您的梦想之旅
          </p>
        </div>
      </section>

      {/* Search and Filter */}
      <section className="py-8 border-b border-neutral-200 dark:border-neutral-800">
        <div className="container space-y-6">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <Input
              type="text"
              placeholder="搜索目的地..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 py-3 text-base"
            />
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <Button
                key={cat.value || "all"}
                variant={selectedCategory === cat.value ? "default" : "outline"}
                onClick={() => setSelectedCategory(cat.value)}
                className={
                  selectedCategory === cat.value
                    ? "bg-blue-600 hover:bg-blue-700 text-white"
                    : ""
                }
              >
                {cat.name}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="py-12 flex-1">
        <div className="container">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="h-64 w-full rounded-lg" />
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : destinations && destinations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {destinations.map((destination) => (
                <Link key={destination.id} href={`/destination/${destination.slug}`}>
                  <a>
                    <Card className="overflow-hidden hover:shadow-elegant-lg transition-elegant group cursor-pointer h-full flex flex-col">
                      {/* Image */}
                      <div className="relative h-64 bg-neutral-200 dark:bg-neutral-700 overflow-hidden">
                        {destination.coverImage ? (
                          <img
                            src={destination.coverImage}
                            alt={destination.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <MapPin className="w-12 h-12 text-neutral-400" />
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="p-6 flex flex-col flex-1">
                        <h3 className="text-xl font-bold mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-elegant">
                          {destination.name}
                        </h3>
                        <p className="text-neutral-600 dark:text-neutral-400 text-sm mb-4 flex-1">
                          {destination.country}
                          {destination.region && ` • ${destination.region}`}
                        </p>

                        {destination.description && (
                          <p className="text-neutral-600 dark:text-neutral-400 text-sm mb-4 line-clamp-2">
                            {destination.description}
                          </p>
                        )}

                        {/* Rating and Info */}
                        <div className="flex items-center justify-between pt-4 border-t border-neutral-200 dark:border-neutral-700">
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                            <span className="font-semibold text-sm">
                              {destination.rating}
                            </span>
                            <span className="text-neutral-500 text-xs">
                              ({destination.reviewCount})
                            </span>
                          </div>
                          <span className="text-xs px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full">
                            {destination.category}
                          </span>
                        </div>
                      </div>
                    </Card>
                  </a>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <MapPin className="w-16 h-16 text-neutral-300 dark:text-neutral-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">未找到目的地</h3>
              <p className="text-neutral-600 dark:text-neutral-400">
                请尝试调整搜索条件或筛选条件
              </p>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
