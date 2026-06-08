import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Menu, X, Heart, MapPin } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { getLoginUrl } from "@/const";

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout, isAuthenticated } = useAuth();

  const categories = [
    { name: "海滩", value: "beach" },
    { name: "山地", value: "mountain" },
    { name: "城市", value: "city" },
    { name: "文化", value: "culture" },
    { name: "冒险", value: "adventure" },
    { name: "自然", value: "nature" },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 shadow-sm">
      <div className="container flex items-center justify-between h-16">
        {/* Logo */}
        <Link href="/">
          <a className="flex items-center gap-2 text-2xl font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-elegant">
            <MapPin className="w-6 h-6" />
            <span className="hidden sm:inline">探索世界</span>
          </a>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          <Link href="/destinations">
            <a className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-elegant font-medium">
              目的地
            </a>
          </Link>
          <Link href="/guides">
            <a className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-elegant font-medium">
              攻略
            </a>
          </Link>
          {isAuthenticated && (
            <Link href="/itineraries">
              <a className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-elegant font-medium">
                我的行程
              </a>
            </Link>
          )}
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <>
              <div className="hidden sm:flex items-center gap-2 text-sm">
                <span className="text-neutral-600 dark:text-neutral-400">{user?.name}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => logout()}
                className="hidden sm:inline-flex"
              >
                退出
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              onClick={() => (window.location.href = getLoginUrl())}
              className="hidden sm:inline-flex bg-blue-600 hover:bg-blue-700 text-white"
            >
              登录
            </Button>
          )}

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-elegant"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="md:hidden border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800">
          <div className="container py-4 space-y-3">
            <Link href="/destinations">
              <a className="block px-3 py-2 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-elegant rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-700">
                目的地
              </a>
            </Link>
            <Link href="/guides">
              <a className="block px-3 py-2 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-elegant rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-700">
                攻略
              </a>
            </Link>
            {isAuthenticated && (
              <Link href="/itineraries">
                <a className="block px-3 py-2 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-elegant rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-700">
                  我的行程
                </a>
              </Link>
            )}

            <div className="pt-3 border-t border-neutral-200 dark:border-neutral-700 space-y-2">
              {isAuthenticated ? (
                <>
                  <div className="px-3 py-2 text-sm text-neutral-600 dark:text-neutral-400">
                    {user?.name}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => logout()}
                    className="w-full"
                  >
                    退出
                  </Button>
                </>
              ) : (
                <Button
                  size="sm"
                  onClick={() => (window.location.href = getLoginUrl())}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  登录
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
