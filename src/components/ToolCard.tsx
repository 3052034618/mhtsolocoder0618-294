import { Link } from 'react-router-dom';
import { Star, Eye, Tag } from 'lucide-react';
import type { Tool } from '@/types';
import { formatPrice, formatToolStatus, formatToolStatusColor, formatNumber } from '@/utils/format';
import { cn } from '@/lib/utils';

interface ToolCardProps {
  tool: Tool;
  className?: string;
}

export default function ToolCard({ tool, className }: ToolCardProps) {
  return (
    <Link
      to={`/tool/${tool.id}`}
      className={cn(
        'group bg-white rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1',
        className
      )}
    >
      <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
        {tool.coverImage ? (
          <img
            src={tool.coverImage}
            alt={tool.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
            <Tag className="w-12 h-12 text-primary-400" />
          </div>
        )}
        <div className="absolute top-3 left-3">
          <span className={cn(
            'px-2.5 py-1 text-xs font-medium rounded-full',
            formatToolStatusColor(tool.status)
          )}>
            {formatToolStatus(tool.status)}
          </span>
        </div>
        <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/40 backdrop-blur-sm text-white px-2 py-1 rounded-full text-xs">
          <Eye className="w-3.5 h-3.5" />
          {formatNumber(tool.viewCount)}
        </div>
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-1 group-hover:text-primary-600 transition-colors">
          {tool.title}
        </h3>
        <p className="text-gray-500 text-sm mb-3 line-clamp-2 h-10">
          {tool.description}
        </p>

        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            <span className="text-sm font-medium text-gray-900">{tool.rating.toFixed(1)}</span>
          </div>
          <span className="text-gray-300">|</span>
          <span className="text-sm text-gray-500">{tool.reviewCount} 条评价</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-bold text-primary-600">
              {formatPrice(tool.price, tool.priceUnit)}
            </span>
          </div>
          {tool.owner && (
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center">
                <span className="text-xs font-medium text-primary-600">
                  {tool.owner.nickname?.[0] || tool.owner.username[0]}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
