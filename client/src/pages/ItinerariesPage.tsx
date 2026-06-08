import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Trash2, Edit2, Calendar, MapPin } from "lucide-react";
import { Link } from "wouter";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

export default function ItinerariesPage() {
  const { isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const { data: itineraries, isLoading, refetch } = trpc.itineraries.list.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const createMutation = trpc.itineraries.create.useMutation({
    onSuccess: () => {
      setTitle("");
      setDescription("");
      setIsOpen(false);
      refetch();
    },
  });

  const deleteMutation = trpc.itineraries.delete.useMutation({
    onSuccess: () => {
      refetch();
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-neutral-900">
        <Navigation />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-4">行程规划工具</h1>
            <p className="text-neutral-600 dark:text-neutral-400 mb-8">
              请登录后使用行程规划功能
            </p>
            <Button
              size="lg"
              onClick={() => (window.location.href = getLoginUrl())}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              登录
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-neutral-900">
      <Navigation />

      {/* Header */}
      <section className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-neutral-800 dark:to-neutral-900 py-12">
        <div className="container flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-4">我的行程</h1>
            <p className="text-neutral-600 dark:text-neutral-400 text-lg">
              创建和管理您的旅行计划
            </p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white">
                <Plus className="w-5 h-5 mr-2" />
                新建行程
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>创建新行程</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">行程名称</label>
                  <Input
                    placeholder="例如：日本东京之旅"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">描述</label>
                  <Input
                    placeholder="描述您的旅行计划"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
                <Button
                  onClick={() =>
                    createMutation.mutate({
                      title,
                      description,
                    })
                  }
                  disabled={!title || createMutation.isPending}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {createMutation.isPending ? "创建中..." : "创建"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </section>

      {/* Itineraries List */}
      <section className="py-12 flex-1">
        <div className="container">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-64 w-full rounded-lg" />
              ))}
            </div>
          ) : itineraries && itineraries.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {itineraries.map((itinerary: any) => (
                <Link key={itinerary.id} href={`/itinerary/${itinerary.id}`}>
                  <a>
                    <Card className="p-6 hover:shadow-elegant-lg transition-elegant cursor-pointer h-full flex flex-col">
                      <div className="flex items-start justify-between mb-4">
                        <h3 className="text-xl font-bold flex-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-elegant">
                          {itinerary.title}
                        </h3>
                        <span className="text-xs px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full ml-2">
                          {itinerary.status}
                        </span>
                      </div>

                      {itinerary.description && (
                        <p className="text-neutral-600 dark:text-neutral-400 text-sm mb-4 flex-1 line-clamp-2">
                          {itinerary.description}
                        </p>
                      )}

                      <div className="space-y-2 pt-4 border-t border-neutral-200 dark:border-neutral-700">
                        {itinerary.startDate && (
                          <div className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
                            <Calendar className="w-4 h-4" />
                            <span>
                              {new Date(itinerary.startDate).toLocaleDateString()}
                              {itinerary.endDate &&
                                ` - ${new Date(itinerary.endDate).toLocaleDateString()}`}
                            </span>
                          </div>
                        )}
                        {itinerary.destinations && itinerary.destinations.length > 0 && (
                          <div className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
                            <MapPin className="w-4 h-4" />
                            <span>{itinerary.destinations.length} 个目的地</span>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2 mt-4 pt-4 border-t border-neutral-200 dark:border-neutral-700">
                        <Link href={`/itinerary/${itinerary.id}`}>
                          <a className="flex-1">
                            <Button
                              variant="outline"
                              size="sm"
                              className="w-full"
                            >
                              <Edit2 className="w-4 h-4 mr-1" />
                              编辑
                            </Button>
                          </a>
                        </Link>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-red-600 hover:text-red-700"
                          onClick={(e) => {
                            e.preventDefault();
                            if (
                              confirm(
                                "确定要删除这个行程吗？"
                              )
                            ) {
                              deleteMutation.mutate({ id: itinerary.id });
                            }
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </Card>
                  </a>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Calendar className="w-16 h-16 text-neutral-300 dark:text-neutral-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">还没有行程</h3>
              <p className="text-neutral-600 dark:text-neutral-400 mb-6">
                创建您的第一个旅行计划
              </p>
              <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                    <Plus className="w-5 h-5 mr-2" />
                    新建行程
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>创建新行程</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        行程名称
                      </label>
                      <Input
                        placeholder="例如：日本东京之旅"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        描述
                      </label>
                      <Input
                        placeholder="描述您的旅行计划"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                      />
                    </div>
                    <Button
                      onClick={() =>
                        createMutation.mutate({
                          title,
                          description,
                        })
                      }
                      disabled={!title || createMutation.isPending}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      {createMutation.isPending ? "创建中..." : "创建"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
