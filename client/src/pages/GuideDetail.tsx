import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, Eye, Heart, Share2, ChevronLeft, Calendar } from "lucide-react";
import { Link, useParams } from "wouter";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { useAuth } from "@/_core/hooks/useAuth";
import { useState } from "react";
import { Streamdown } from "streamdown";

export default function GuideDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { isAuthenticated } = useAuth();
  const [isFavorited, setIsFavorited] = useState(false);

  const { data: guide, isLoading } = trpc.guides.detail.useQuery({
    slug: slug || "",
  });

  const { data: reviews } = trpc.reviews.guideReviews.useQuery(
    { guideId: guide?.id || 0, limit: 5 },
    { enabled: !!guide?.id }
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

  if (!guide) {
    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-neutral-900">
        <Navigation />
        <div className="container py-12 text-center">
          <h1 className="text-2xl font-bold mb-4">攻略未找到</h1>
          <Link href="/guides">
            <a>
              <Button>返回攻略列表</Button>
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
        {guide.coverImage ? (
          <img
            src={guide.coverImage}
            alt={guide.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Eye className="w-24 h-24 text-neutral-400" />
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
            <h1 className="text-5xl font-bold mb-2">{guide.title}</h1>
            {guide.author && (
              <p className="text-lg text-gray-200">作者: {guide.author}</p>
            )}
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
                    <div className="font-semibold">{guide.rating}</div>
                    <div className="text-sm text-neutral-600 dark:text-neutral-400">
                      {guide.reviewCount} 条评价
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Eye className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <div>
                    <div className="font-semibold">{guide.viewCount}</div>
                    <div className="text-sm text-neutral-600 dark:text-neutral-400">
                      次浏览
                    </div>
                  </div>
                </div>

                {guide.category && (
                  <div>
                    <span className="text-xs px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full">
                      {guide.category}
                    </span>
                  </div>
                )}
              </div>

              {/* Description */}
              {guide.description && (
                <div>
                  <h2 className="text-2xl font-bold mb-4">概述</h2>
                  <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                    {guide.description}
                  </p>
                </div>
              )}

              {/* Content */}
              {guide.content && (
                <div>
                  <h2 className="text-2xl font-bold mb-4">详细内容</h2>
                  <div className="prose dark:prose-invert max-w-none">
                    <Streamdown>{guide.content}</Streamdown>
                  </div>
                </div>
              )}

              {/* Reviews Section */}
              {reviews && reviews.length > 0 && (
                <div>
                  <h2 className="text-2xl font-bold mb-6">用户评价</h2>
                  <div className="space-y-4">
                    {reviews.map((review: any) => (
                      <Card key={review.id} className="p-6">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <div className="flex">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-4 h-4 ${
                                    i < review.rating
                                      ? "fill-amber-400 text-amber-400"
                                      : "text-neutral-300"
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-sm font-semibold">
                              {review.rating} 星
                            </span>
                          </div>
                          <span className="text-xs text-neutral-500">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        {review.title && (
                          <h3 className="font-semibold mb-2">{review.title}</h3>
                        )}
                        {review.content && (
                          <p className="text-neutral-600 dark:text-neutral-400">
                            {review.content}
                          </p>
                        )}
                      </Card>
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
              </Card>

              {/* Quick Info */}
              <Card className="p-6">
                <h3 className="font-bold mb-4">攻略信息</h3>
                <div className="space-y-3 text-sm">
                  {guide.category && (
                    <div>
                      <div className="text-neutral-600 dark:text-neutral-400">
                        分类
                      </div>
                      <div className="font-semibold">{guide.category}</div>
                    </div>
                  )}
                  {guide.author && (
                    <div>
                      <div className="text-neutral-600 dark:text-neutral-400">
                        作者
                      </div>
                      <div className="font-semibold">{guide.author}</div>
                    </div>
                  )}
                  <div>
                    <div className="text-neutral-600 dark:text-neutral-400">
                      发布时间
                    </div>
                    <div className="font-semibold">
                      {new Date(guide.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
