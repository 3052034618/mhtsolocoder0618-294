import { useEffect } from 'react';
import { ArrowRight, TrendingUp, Shield, Clock, Award } from 'lucide-react';
import ToolCard from '@/components/ToolCard';
import CategoryIcon from '@/components/CategoryIcon';
import useToolStore from '@/stores/toolStore';

const categories = [
  { name: '电动工具', count: 128 },
  { name: '手动工具', count: 86 },
  { name: '户外装备', count: 64 },
  { name: '数码设备', count: 52 },
  { name: '清洁设备', count: 41 },
  { name: '厨房用具', count: 38 },
];

export default function Home() {
  const { tools, fetchTools, isLoading } = useToolStore();

  useEffect(() => {
    fetchTools({ page: 1, pageSize: 8 });
  }, [fetchTools]);

  return (
    <div className="animate-fade-in">
      <section className="bg-gradient-to-br from-primary-500 via-primary-600 to-primary-700 text-white py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
              让闲置工具创造价值
              <br />
              <span className="text-primary-200">轻松租，放心用</span>
            </h1>
            <p className="text-lg text-primary-100 mb-8">
              专业的工具租赁平台，覆盖电动、手动、测量等多种工具品类，满足您的各种施工需求。
            </p>
            <div className="flex flex-wrap gap-4">
              <button className="px-8 py-3 bg-white text-primary-600 font-semibold rounded-full hover:bg-primary-50 transition-colors shadow-lg flex items-center gap-2">
                立即找工具
                <ArrowRight className="w-5 h-5" />
              </button>
              <button className="px-8 py-3 bg-primary-400/30 text-white font-semibold rounded-full hover:bg-primary-400/40 transition-colors border border-primary-300/50">
                发布闲置工具
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="flex items-center gap-4 p-4 rounded-xl bg-primary-50">
              <div className="w-12 h-12 bg-primary-500 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">10,000+</p>
                <p className="text-sm text-gray-500">可租工具</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 rounded-xl bg-green-50">
              <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">100%</p>
                <p className="text-sm text-gray-500">安全保障</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 rounded-xl bg-blue-50">
              <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">24h</p>
                <p className="text-sm text-gray-500">快速响应</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 rounded-xl bg-purple-50">
              <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center">
                <Award className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">98%</p>
                <p className="text-sm text-gray-500">好评率</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-gray-900">工具分类</h2>
            <a href="#" className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center gap-1">
              查看全部
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
          <div className="grid grid-cols-4 md:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <div
                key={cat.name}
                className="flex flex-col items-center p-4 bg-white rounded-xl hover:shadow-md transition-shadow cursor-pointer group"
              >
                <CategoryIcon category={cat.name} size={24} />
                <p className="mt-3 text-sm font-medium text-gray-700 group-hover:text-primary-600 transition-colors">
                  {cat.name}
                </p>
                <p className="text-xs text-gray-400 mt-1">{cat.count}件</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-gray-900">热门推荐</h2>
            <a href="#" className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center gap-1">
              查看更多
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-card animate-pulse">
                  <div className="aspect-[4/3] bg-gray-200" />
                  <div className="p-4 space-y-3">
                    <div className="h-5 bg-gray-200 rounded w-3/4" />
                    <div className="h-4 bg-gray-200 rounded w-full" />
                    <div className="h-4 bg-gray-200 rounded w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {tools.map((tool) => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
