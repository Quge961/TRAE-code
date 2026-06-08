import { MapPin, Mail, Phone, Facebook, Twitter, Instagram } from "lucide-react";
import { Link } from "wouter";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-neutral-900 dark:bg-neutral-950 text-neutral-100 mt-20">
      <div className="container py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-6 h-6 text-blue-400" />
              <span className="text-xl font-bold">探索世界</span>
            </div>
            <p className="text-neutral-400 text-sm leading-relaxed">
              您的专属旅行指南，发现世界的美妙，规划完美的旅程。
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">快速链接</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/destinations">
                  <a className="text-neutral-400 hover:text-white transition-elegant">
                    目的地
                  </a>
                </Link>
              </li>
              <li>
                <Link href="/guides">
                  <a className="text-neutral-400 hover:text-white transition-elegant">
                    旅行攻略
                  </a>
                </Link>
              </li>
              <li>
                <Link href="/itineraries">
                  <a className="text-neutral-400 hover:text-white transition-elegant">
                    行程规划
                  </a>
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-semibold mb-4">目的地分类</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/destinations?category=beach">
                  <a className="text-neutral-400 hover:text-white transition-elegant">
                    海滩
                  </a>
                </Link>
              </li>
              <li>
                <Link href="/destinations?category=mountain">
                  <a className="text-neutral-400 hover:text-white transition-elegant">
                    山地
                  </a>
                </Link>
              </li>
              <li>
                <Link href="/destinations?category=city">
                  <a className="text-neutral-400 hover:text-white transition-elegant">
                    城市
                  </a>
                </Link>
              </li>
              <li>
                <Link href="/destinations?category=culture">
                  <a className="text-neutral-400 hover:text-white transition-elegant">
                    文化
                  </a>
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">联系我们</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2 text-neutral-400">
                <Mail className="w-4 h-4" />
                <span>info@travelworld.com</span>
              </li>
              <li className="flex items-center gap-2 text-neutral-400">
                <Phone className="w-4 h-4" />
                <span>+86 123 4567 8900</span>
              </li>
            </ul>
            <div className="flex gap-4 mt-4">
              <a
                href="#"
                className="text-neutral-400 hover:text-blue-400 transition-elegant"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="text-neutral-400 hover:text-blue-400 transition-elegant"
              >
                <Twitter className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="text-neutral-400 hover:text-blue-400 transition-elegant"
              >
                <Instagram className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-neutral-800 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center text-sm text-neutral-400">
            <p>&copy; {currentYear} 探索世界. 版权所有。</p>
            <div className="flex gap-6 mt-4 md:mt-0">
              <a href="#" className="hover:text-white transition-elegant">
                隐私政策
              </a>
              <a href="#" className="hover:text-white transition-elegant">
                服务条款
              </a>
              <a href="#" className="hover:text-white transition-elegant">
                联系我们
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
