import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, MapPin, Calendar, Heart, Share2, ChevronLeft } from "lucide-react";
import { Link, useParams } from "wouter";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { useAuth } from "@/_core/hooks/useAuth";
import { useState } from "react";

export default function DestinationDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { isAuthenticated } = useAuth();
  const [isFavorited, setIsFavorited] = useState(false);

  const { data: destination, isLoading } = trpc.destinations.detail.useQuery({
    slug: slug || "",
  });

  const { data: attractions } = trpc.attractions.byDestination.useQuery(
    { destinationId: destination?.id || 0 },
    { enabled: !!destination?.id }
  );

  const { data: guides } = trpc.guides.byDestination.useQuery(
    { destinationId: destination?.id || 0, limit: 6 },
    { enabled: !!destination?.id }
  );

  const { data: reviews } = trpc.reviews.destinationReviews.useQuery(
    { destinationId: destination?.id || 0, limit: 5 },
    { enabled: !!destination?.id }
  );

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-neutral-900">
        <Navigation />
        <div className="container py-12 space-y-6">
          <Skeleton className="h-96 w-full rounded-lg" />
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-6 w-1/2" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!destination) {
    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-neutral-900">
        <Navigation />
        <div className="container py-12 text-center">
          <h1 className="text-2xl font-bold mb-4">目的地未找到</h1>
          <Link href="/destinations">
            <a>
              <Button>返回目的地列表</Button>
            </a>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-neutral-900">
      <Navigation />

      {/* Hero Image */}
      <section className="relative h-96 md:h-[500px] bg-neutral-200 dark:bg-neutral-700 overflow-hidden">
        {destination.coverImage ? (
          <img
            src={destination.coverImage}
            alt={destination.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <MapPin className="w-24 h-24 text-neutral-400" />
          </div>
        )}

        {/* Back Button */}
        <button
          onClick={() => window.history.back()}
          className="absolute top-6 left-6 bg-white dark:bg-neutral-900 rounded-full p-2 shadow-lg hover:shadow-elegant transition-elegant"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        {/* Overlay with Title */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end">
          <div className="container pb-8 text-white">
            <h1 className="text-5xl font-bold mb-2">{destination.name}</h1>
            <p className="text-lg text-gray-200">
              {destination.country}
              {destination.region && ` • ${destination.region}`}
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 flex-1">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Info Bar */}
              <div className="flex flex-wrap gap-6 pb-8 border-b border-neutral-200 dark:border-neutral-800">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                  <div>
                    <div className="font-semibold">{destination.rating}</div>
                    <div className="text-sm text-neutral-600 dark:text-neutral-400">
                      {destination.reviewCount} 条评价
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <div>
                    <div className="font-semibold">最佳季节</div>
                    <div className="text-sm text-neutral-600 dark:text-neutral-400">
                      {destination.bestSeasons || "全年"}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-red-600 dark:text-red-400" />
                  <div>
                    <div className="font-semibold">分类</div>
                    <div className="text-sm text-neutral-600 dark:text-neutral-400">
                      {destination.category}
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              {destination.description && (
                <div>
                  <h2 className="text-2xl font-bold mb-4">介绍</h2>
                  <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                    {destination.description}
                  </p>
                </div>
              )}

              {destination.longDescription && (
                <div>
                  <h2 className="text-2xl font-bold mb-4">详细介绍</h2>
                  <div className="prose dark:prose-invert max-w-none">
                    <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed whitespace-pre-wrap">
                      {destination.longDescription}
                    </p>
                  </div>
                </div>
              )}

              {/* Attractions */}
              {attractions && attractions.length > 0 && (
                <div>
                  <h2 className="text-2xl font-bold mb-6">热门景点</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {attractions?.slice(0, 6).map((attraction: any) => (
                      <Card key={attraction.id} className="overflow-hidden">
                        {attraction.image && (
                          <div className="h-48 bg-neutral-200 dark:bg-neutral-700 overflow-hidden">
                            <img
                              src={attraction.image}
                              alt={attraction.name}
                              className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                            />
                          </div>
                        )}
                        <div className="p-4">
                          <h3 className="font-bold mb-2">{attraction.name}</h3>
                          {attraction.description && (
                            <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-3 line-clamp-2">
                              {attraction.description}
                            </p>
                          )}
                          <div className="flex items-center justify-between text-sm">
                            {attraction.rating && (
                              <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                                <span className="font-semibold">{attraction.rating}</span>
                              </div>
                            )}
                            {attraction.ticketPrice && (
                              <span className="text-blue-600 dark:text-blue-400">
                                {attraction.ticketPrice}
                              </span>
                            )}
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Related Guides */}
              {guides && guides.length > 0 && (
                <div>
                  <h2 className="text-2xl font-bold mb-6">相关攻略</h2>
                  <div className="space-y-4">
                    {guides?.map((guide: any) => (
                      <Link key={guide.id} href={`/guide/${guide.slug}`}>
                        <a>
                          <Card className="p-4 hover:shadow-elegant transition-elegant cursor-pointer flex gap-4">
                            {guide.coverImage && (
                              <div className="w-24 h-24 bg-neutral-200 dark:bg-neutral-700 rounded overflow-hidden flex-shrink-0">
                                <img
                                  src={guide.coverImage}
                                  alt={guide.title}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}
                            <div className="flex-1">
                              <h3 className="font-bold mb-1">{guide.title}</h3>
                              <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-2 line-clamp-2">
                                {guide.description}
                              </p>
                              <div className="flex items-center gap-2 text-xs text-neutral-500">
                                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                <span>{guide.rating}</span>
                                <span>•</span>
                                <span>{guide.viewCount} 次浏览</span>
                              </div>
                            </div>
                          </Card>
                        </a>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              {/* Action Buttons */}
              <Card className="p-6 space-y-4">
                <Button
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={() => {
                    if (isAuthenticated) {
                      setIsFavorited(!isFavorited);
                    } else {
                      window.location.href = "/login";
                    }
                  }}
                >
                  <Heart
                    className={`w-5 h-5 mr-2 ${
                      isFavorited ? "fill-current" : ""
                    }`}
                  />
                  {isFavorited ? "已收藏" : "收藏"}
                </Button>

                <Button variant="outline" className="w-full">
                  <Share2 className="w-5 h-5 mr-2" />
                  分享
                </Button>

                {isAuthenticated && (
                  <Link href="/itineraries">
                    <a>
                      <Button variant="outline" className="w-full">
                        添加到行程
                      </Button>
                    </a>
                  </Link>
                )}
              </Card>

              {/* Quick Info */}
              <Card className="p-6">
                <h3 className="font-bold mb-4">快速信息</h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <div className="text-neutral-600 dark:text-neutral-400">国家</div>
                    <div className="font-semibold">{destination.country}</div>
                  </div>
                  {destination.region && (
                    <div>
                      <div className="text-neutral-600 dark:text-neutral-400">地区</div>
                      <div className="font-semibold">{destination.region}</div>
                    </div>
                  )}
                  <div>
                    <div className="text-neutral-600 dark:text-neutral-400">最佳季节</div>
                    <div className="font-semibold">
                      {destination.bestSeasons || "全年"}
                    </div>
                  </div>
                </div>
              </Card>

              {/* Reviews */}
              {reviews && reviews.length > 0 && (
                <Card className="p-6">
                  <h3 className="font-bold mb-4">最新评价</h3>
                  <div className="space-y-4">
                    {reviews?.map((review: any) => (
                      <div key={review.id} className="pb-4 border-b border-neutral-200 dark:border-neutral-700 last:border-0">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3 h-3 ${
                                  i < review.rating
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-neutral-300"
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-xs text-neutral-500">
                            {review.rating} 星
                          </span>
                        </div>
                        {review.title && (
                          <h4 className="font-semibold text-sm mb-1">
                            {review.title}
                          </h4>
                        )}
                        {review.content && (
                          <p className="text-xs text-neutral-600 dark:text-neutral-400 line-clamp-2">
                            {review.content}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
