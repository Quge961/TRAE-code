import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Trash2, Edit2, Calendar, MapPin, ChevronLeft } from "lucide-react";
import { Link, useParams } from "wouter";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { useAuth } from "@/_core/hooks/useAuth";
import { useState } from "react";

export default function ItineraryDetail() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [newItemDay, setNewItemDay] = useState(1);
  const [newItemTitle, setNewItemTitle] = useState("");

  const { data: itinerary, isLoading, refetch } = trpc.itineraries.detail.useQuery(
    { id: parseInt(id || "0") },
    { enabled: isAuthenticated && !!id }
  );

  const { data: items } = trpc.itineraries.items.useQuery(
    { itineraryId: parseInt(id || "0") },
    { enabled: isAuthenticated && !!id && !!itinerary?.id }
  );

  const addItemMutation = trpc.itineraries.addItem.useMutation({
    onSuccess: () => {
      setNewItemDay(1);
      setNewItemTitle("");
      setIsAddingItem(false);
      refetch();
    },
  });

  const removeItemMutation = trpc.itineraries.removeItem.useMutation({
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
            <h1 className="text-3xl font-bold mb-4">请登录</h1>
            <p className="text-neutral-600 dark:text-neutral-400">
              您需要登录才能查看行程详情
            </p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-neutral-900">
        <Navigation />
        <div className="container py-12 space-y-6">
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-96 w-full rounded-lg" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!itinerary) {
    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-neutral-900">
        <Navigation />
        <div className="container py-12 text-center">
          <h1 className="text-2xl font-bold mb-4">行程未找到</h1>
          <Link href="/itineraries">
            <a>
              <Button>返回我的行程</Button>
            </a>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const groupedItems = items?.reduce((acc: any, item: any) => {
    if (!acc[item.day]) {
      acc[item.day] = [];
    }
    acc[item.day].push(item);
    return acc;
  }, {});

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-neutral-900">
      <Navigation />

      {/* Header */}
      <section className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-neutral-800 dark:to-neutral-900 py-12 border-b border-neutral-200 dark:border-neutral-800">
        <div className="container flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => window.history.back()}
              className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-elegant"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-4xl font-bold mb-2">{itinerary.title}</h1>
              {itinerary.description && (
                <p className="text-neutral-600 dark:text-neutral-400">
                  {itinerary.description}
                </p>
              )}
            </div>
          </div>
          <span className="text-sm px-4 py-2 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full">
            {itinerary.status}
          </span>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 flex-1">
        <div className="container">
          {/* Date Range */}
          {(itinerary.startDate || itinerary.endDate) && (
            <Card className="p-6 mb-8">
              <div className="flex items-center gap-4">
                <Calendar className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                <div>
                  <div className="text-sm text-neutral-600 dark:text-neutral-400">
                    旅行日期
                  </div>
                  <div className="font-semibold">
                    {itinerary.startDate && new Date(itinerary.startDate).toLocaleDateString()}
                    {itinerary.endDate &&
                      ` - ${new Date(itinerary.endDate).toLocaleDateString()}`}
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Add Item Button */}
          <div className="mb-8">
            <Dialog open={isAddingItem} onOpenChange={setIsAddingItem}>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                  <Plus className="w-5 h-5 mr-2" />
                  添加活动
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>添加行程活动</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">第几天</label>
                    <Input
                      type="number"
                      min="1"
                      value={newItemDay}
                      onChange={(e) => setNewItemDay(parseInt(e.target.value) || 1)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">活动名称</label>
                    <Input
                      placeholder="例如：参观故宫"
                      value={newItemTitle}
                      onChange={(e) => setNewItemTitle(e.target.value)}
                    />
                  </div>
                  <Button
                    onClick={() =>
                      addItemMutation.mutate({
                        itineraryId: itinerary.id,
                        day: newItemDay,
                        title: newItemTitle,
                      })
                    }
                    disabled={!newItemTitle || addItemMutation.isPending}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    {addItemMutation.isPending ? "添加中..." : "添加"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Timeline */}
          {groupedItems && Object.keys(groupedItems).length > 0 ? (
            <div className="space-y-8">
              {Object.keys(groupedItems)
                .sort((a, b) => parseInt(a) - parseInt(b))
                .map((day) => (
                  <div key={day}>
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                        {day}
                      </div>
                      <h3 className="text-2xl font-bold">第 {day} 天</h3>
                    </div>

                    <div className="space-y-3 ml-6 border-l-2 border-blue-200 dark:border-blue-800 pl-6">
                      {groupedItems[day].map((item: any) => (
                        <Card key={item.id} className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-bold text-lg mb-1">
                                {item.title}
                              </h4>
                              {item.description && (
                                <p className="text-neutral-600 dark:text-neutral-400 text-sm mb-2">
                                  {item.description}
                                </p>
                              )}
                              <div className="flex flex-wrap gap-3 text-xs text-neutral-500">
                                {item.startTime && (
                                  <span>开始: {item.startTime}</span>
                                )}
                                {item.endTime && (
                                  <span>结束: {item.endTime}</span>
                                )}
                              </div>
                            </div>
                            <button
                              onClick={() =>
                                removeItemMutation.mutate({
                                  itemId: item.id,
                                  itineraryId: itinerary.id,
                                })
                              }
                              className="p-2 hover:bg-red-100 dark:hover:bg-red-900 text-red-600 dark:text-red-400 rounded transition-elegant"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <MapPin className="w-16 h-16 text-neutral-300 dark:text-neutral-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">还没有添加活动</h3>
              <p className="text-neutral-600 dark:text-neutral-400 mb-6">
                开始规划您的旅程吧
              </p>
              <Dialog open={isAddingItem} onOpenChange={setIsAddingItem}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                    <Plus className="w-5 h-5 mr-2" />
                    添加第一个活动
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>添加行程活动</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">第几天</label>
                      <Input
                        type="number"
                        min="1"
                        value={newItemDay}
                        onChange={(e) => setNewItemDay(parseInt(e.target.value) || 1)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">活动名称</label>
                      <Input
                        placeholder="例如：参观故宫"
                        value={newItemTitle}
                        onChange={(e) => setNewItemTitle(e.target.value)}
                      />
                    </div>
                    <Button
                      onClick={() =>
                        addItemMutation.mutate({
                          itineraryId: itinerary.id,
                          day: newItemDay,
                          title: newItemTitle,
                        })
                      }
                      disabled={!newItemTitle || addItemMutation.isPending}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      {addItemMutation.isPending ? "添加中..." : "添加"}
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
