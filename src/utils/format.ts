export function formatPrice(price: number, unit?: string): string {
  const formatted = `¥${price.toFixed(2)}`;
  if (!unit) return formatted;

  const unitMap: Record<string, string> = {
    hour: '/小时',
    day: '/天',
    week: '/周',
    month: '/月',
    once: '',
  };
  return `${formatted}${unitMap[unit] || unit}`;
}

export function formatDate(date: string | Date, format: string = 'YYYY-MM-DD HH:mm'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');

  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
}

export function formatCreditScore(score: number): string {
  if (score >= 900) return '极好';
  if (score >= 800) return '优秀';
  if (score >= 700) return '良好';
  if (score >= 600) return '中等';
  return '较差';
}

export function formatCreditScoreColor(score: number): string {
  if (score >= 900) return 'text-green-600';
  if (score >= 800) return 'text-emerald-600';
  if (score >= 700) return 'text-blue-600';
  if (score >= 600) return 'text-yellow-600';
  return 'text-red-600';
}

export function formatOrderStatus(status: string): string {
  const statusMap: Record<string, string> = {
    pending: '待确认',
    confirmed: '已确认',
    picked: '已取件',
    returned: '已归还',
    completed: '已完成',
    cancelled: '已取消',
    paid: '已支付',
    delivered: '已发货',
    disputed: '纠纷中',
  };
  return statusMap[status] || status;
}

export function formatOrderStatusColor(status: string): string {
  const colorMap: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    picked: 'bg-cyan-100 text-cyan-800',
    returned: 'bg-orange-100 text-orange-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-gray-100 text-gray-800',
    paid: 'bg-blue-100 text-blue-800',
    delivered: 'bg-purple-100 text-purple-800',
    disputed: 'bg-red-100 text-red-800',
  };
  return colorMap[status] || 'bg-gray-100 text-gray-800';
}

export function formatToolStatus(status: string): string {
  const statusMap: Record<string, string> = {
    available: '可租',
    rented: '已出租',
    maintenance: '维护中',
    offline: '已下架',
  };
  return statusMap[status] || status;
}

export function formatToolStatusColor(status: string): string {
  const colorMap: Record<string, string> = {
    available: 'bg-green-100 text-green-800',
    rented: 'bg-blue-100 text-blue-800',
    maintenance: 'bg-yellow-100 text-yellow-800',
    offline: 'bg-gray-100 text-gray-800',
  };
  return colorMap[status] || 'bg-gray-100 text-gray-800';
}

export function formatNumber(num: number): string {
  if (num >= 10000) {
    return `${(num / 10000).toFixed(1)}万`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}k`;
  }
  return String(num);
}

export function formatTimeAgo(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diff = now.getTime() - d.getTime();

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  if (years > 0) return `${years}年前`;
  if (months > 0) return `${months}个月前`;
  if (weeks > 0) return `${weeks}周前`;
  if (days > 0) return `${days}天前`;
  if (hours > 0) return `${hours}小时前`;
  if (minutes > 0) return `${minutes}分钟前`;
  return '刚刚';
}
