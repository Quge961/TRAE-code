import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, Search, Eye } from "lucide-react";
import { Link, useSearch } from "wouter";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { useState, useMemo } from "react";

export default function GuidesPage() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const query = params.get("q");

  const [searchQuery, setSearchQuery] = useState(query || "");

  const { data: searchResults, isLoading: searchLoading } =
    trpc.guides.search.useQuery(
      { query: searchQuery, limit: 24 },
      { enabled: searchQuery.length > 0 }
    );

  const { data: allGuides, isLoading: allLoading } = trpc.guides.list.useQuery({
    limit: 24,
    offset: 0,
  });

  const guides = useMemo(() => {
    if (searchQuery) return searchResults;
    return allGuides;
  }, [searchQuery, searchResults, allGuides]);

  const isLoading = searchLoading || allLoading;

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-neutral-900">
      <Navigation />

      {/* Header */}
      <section className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-neutral-800 dark:to-neutral-900 py-12">
        <div className="container">
          <h1 className="text-4xl font-bold mb-4">旅行攻略</h1>
          <p className="text-neutral-600 dark:text-neutral-400 text-lg">
            阅读真实旅行者的经验分享，获取最有价值的旅行建议
          </p>
        </div>
      </section>

      {/* Search */}
      <section className="py-8 border-b border-neutral-200 dark:border-neutral-800">
        <div className="container">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <Input
              type="text"
              placeholder="搜索攻略..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 py-3 text-base"
            />
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="py-12 flex-1">
        <div className="container">
          {isLoading ? (
            <div className="space-y-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="h-48 w-full rounded-lg" />
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : guides && guides.length > 0 ? (
            <div className="space-y-6">
              {guides.map((guide: any) => (
                <Link key={guide.id} href={`/guide/${guide.slug}`}>
                  <a>
                    <Card className="overflow-hidden hover:shadow-elegant-lg transition-elegant cursor-pointer">
                      <div className="flex flex-col md:flex-row">
                        {/* Image */}
                        {guide.coverImage && (
                          <div className="md:w-64 h-48 md:h-auto bg-neutral-200 dark:bg-neutral-700 flex-shrink-0 overflow-hidden">
                            <img
                              src={guide.coverImage}
                              alt={guide.title}
                              className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                            />
                          </div>
                        )}

                        {/* Content */}
                        <div className="p-6 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-xs px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full">
                                {guide.category || "攻略"}
                              </span>
                              {guide.featured && (
                                <span className="text-xs px-3 py-1 bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300 rounded-full">
                                  精选
                                </span>
                              )}
                            </div>
                            <h3 className="text-2xl font-bold mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-elegant">
                              {guide.title}
                            </h3>
                            <p className="text-neutral-600 dark:text-neutral-400 mb-4 line-clamp-2">
                              {guide.description}
                            </p>
                          </div>

                          {/* Footer */}
                          <div className="flex items-center justify-between pt-4 border-t border-neutral-200 dark:border-neutral-700">
                            <div className="flex items-center gap-4 text-sm text-neutral-600 dark:text-neutral-400">
                              <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                                <span className="font-semibold">
                                  {guide.rating}
                                </span>
                                <span>({guide.reviewCount})</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Eye className="w-4 h-4" />
                                <span>{guide.viewCount}</span>
                              </div>
                            </div>
                            {guide.author && (
                              <span className="text-sm text-neutral-500">
                                作者: {guide.author}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </Card>
                  </a>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Search className="w-16 h-16 text-neutral-300 dark:text-neutral-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">未找到攻略</h3>
              <p className="text-neutral-600 dark:text-neutral-400">
                请尝试调整搜索条件
              </p>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
