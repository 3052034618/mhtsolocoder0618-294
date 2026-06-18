import {
  Wrench,
  Hammer,
  Drill,
  Scissors,
  Ruler,
  Paintbrush,
  Zap,
  Leaf,
  Truck,
  Home,
  Laptop,
  Camera,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface CategoryIconProps {
  category: string;
  size?: number;
  className?: string;
}

const categoryIconMap: Record<string, typeof Wrench> = {
  '电动工具': Zap,
  '手动工具': Wrench,
  '测量工具': Ruler,
  '切割工具': Scissors,
  '敲击工具': Hammer,
  '钻孔工具': Drill,
  '涂装工具': Paintbrush,
  '园林工具': Leaf,
  '搬运工具': Truck,
  '家装工具': Home,
  '电子设备': Laptop,
  '摄影器材': Camera,
};

export default function CategoryIcon({ category, size = 20, className }: CategoryIconProps) {
  const Icon = categoryIconMap[category] || Wrench;

  return (
    <div className={cn(
      'w-10 h-10 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center',
      className
    )}>
      <Icon style={{ width: size, height: size }} />
    </div>
  );
}
