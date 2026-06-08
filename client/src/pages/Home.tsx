import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, MapPin, Calendar, Users } from "lucide-react";
import { Link } from "wouter";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

export default function Home() {
  const { data: featured, isLoading: featuredLoading } =
    trpc.destinations.featured.useQuery({ limit: 6 });

  const categories = [
    { name: "海滩", value: "beach", emoji: "🏖️" },
    { name: "山地", value: "mountain", emoji: "⛰️" },
    { name: "城市", value: "city", emoji: "🏙️" },
    { name: "文化", value: "culture", emoji: "🏛️" },
    { name: "冒险", value: "adventure", emoji: "🧗" },
    { name: "自然", value: "nature", emoji: "🌲" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-neutral-900">
      <Navigation />

      {/* Hero Banner */}
      <section className="relative h-screen md:h-[600px] bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 overflow-hidden flex items-center justify-center">
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full mix-blend-multiply filter blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full mix-blend-multiply filter blur-3xl"></div>
        </div>

        {/* Content */}
        <div className="relative z-10 container text-center text-white px-4">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 animate-fade-in">
            探索世界的美妙
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-blue-100 max-w-2xl mx-auto animate-slide-up">
            发现隐藏的宝石，规划完美的旅程，创造终身难忘的回忆
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up">
            <Link href="/destinations">
              <a>
                <Button
                  size="lg"
                  className="bg-white text-blue-600 hover:bg-blue-50 font-semibold px-8"
                >
                  开始探索
                </Button>
              </a>
            </Link>
            <Link href="/guides">
              <a>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white text-white hover:bg-white/10 font-semibold px-8"
                >
                  查看攻略
                </Button>
              </a>
            </Link>
          </div>
        </div>
      </section>

      {/* Category Navigation */}
      <section className="py-16 bg-neutral-50 dark:bg-neutral-800">
        <div className="container">
          <h2 className="text-3xl font-bold mb-12 text-center">按类型浏览</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link key={cat.value} href={`/destinations?category=${cat.value}`}>
                <a>
                  <Card className="p-6 text-center hover:shadow-elegant transition-elegant cursor-pointer group">
                    <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
                      {cat.emoji}
                    </div>
                    <h3 className="font-semibold text-neutral-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-elegant">
                      {cat.name}
                    </h3>
                  </Card>
                </a>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Destinations */}
      <section className="py-20">
        <div className="container">
          <div className="mb-12">
            <h2 className="text-4xl font-bold mb-4">热门目的地</h2>
            <p className="text-neutral-600 dark:text-neutral-400 text-lg">
              发现全球最受欢迎的旅游目的地
            </p>
          </div>

          {featuredLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="h-64 w-full rounded-lg" />
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featured?.map((destination) => (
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
          )}

          <div className="text-center mt-12">
            <Link href="/destinations">
              <a>
                <Button
                  size="lg"
                  variant="outline"
                  className="px-8"
                >
                  查看全部目的地
                </Button>
              </a>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-neutral-50 dark:bg-neutral-800">
        <div className="container">
          <h2 className="text-4xl font-bold mb-12 text-center">为什么选择我们</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-6">
                <MapPin className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-xl font-bold mb-3">精选目的地</h3>
              <p className="text-neutral-600 dark:text-neutral-400">
                精心挑选全球最美的旅游目的地，为您提供独特的旅行体验
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900 rounded-full flex items-center justify-center mx-auto mb-6">
                <Calendar className="w-8 h-8 text-amber-600 dark:text-amber-400" />
              </div>
              <h3 className="text-xl font-bold mb-3">智能规划</h3>
              <p className="text-neutral-600 dark:text-neutral-400">
                使用我们的行程规划工具，轻松创建和管理您的完美旅程
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="text-xl font-bold mb-3">社区分享</h3>
              <p className="text-neutral-600 dark:text-neutral-400">
                阅读真实旅行者的攻略和评论，获取最有价值的旅行建议
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
