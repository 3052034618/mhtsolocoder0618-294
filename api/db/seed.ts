import bcrypt from 'bcryptjs'
import { db, initDatabase } from './index.js'
import type { ToolCategory } from '@/shared/types.js'

async function seed() {
  console.log('开始初始化数据库...')
  initDatabase()

  console.log('清理现有数据...')
  db.pragma('foreign_keys = OFF')
  db.exec('DELETE FROM reviews')
  db.exec('DELETE FROM orders')
  db.exec('DELETE FROM tool_available_slots')
  db.exec('DELETE FROM tools')
  db.exec('DELETE FROM credit_records')
  db.exec('DELETE FROM users')
  db.pragma('foreign_keys = ON')

  console.log('创建用户数据...')
  const passwordHash = await bcrypt.hash('123456', 10)

  const users = [
    { username: 'admin', email: 'admin@example.com', password_hash: passwordHash, phone: '13800000000', role: 'admin', credit_score: 100 },
    { username: '张三', email: 'zhangsan@example.com', password_hash: passwordHash, phone: '13800000001', role: 'user', credit_score: 95 },
    { username: '李四', email: 'lisi@example.com', password_hash: passwordHash, phone: '13800000002', role: 'user', credit_score: 88 },
    { username: '王五', email: 'wangwu@example.com', password_hash: passwordHash, phone: '13800000003', role: 'user', credit_score: 92 },
    { username: '赵六', email: 'zhaoliu@example.com', password_hash: passwordHash, phone: '13800000004', role: 'user', credit_score: 100 },
    { username: '孙七', email: 'sunqi@example.com', password_hash: passwordHash, phone: '13800000005', role: 'user', credit_score: 85 },
  ]

  const insertUser = db.prepare(`
    INSERT INTO users (username, email, password_hash, phone, role, credit_score)
    VALUES (?, ?, ?, ?, ?, ?)
  `)

  const userIds: number[] = []
  for (const user of users) {
    const result = insertUser.run(user.username, user.email, user.password_hash, user.phone, user.role, user.credit_score)
    userIds.push(result.lastInsertRowid as number)
  }
  console.log(`创建了 ${users.length} 个用户`)

  console.log('创建工具数据...')
  const toolsData: {
    name: string
    category: ToolCategory
    description: string
    price_per_day: number
    deposit: number
    location: string
  }[] = [
    { name: '博世电钻', category: '电动工具', description: '专业级博世电钻，适用于木材、金属、瓷砖等多种材质钻孔作业，配备多种钻头。', price_per_day: 25, deposit: 200, location: '北京市朝阳区' },
    { name: '角磨机', category: '电动工具', description: '125mm角磨机，用于金属切割、打磨、抛光等作业，附带多种磨片。', price_per_day: 20, deposit: 150, location: '北京市海淀区' },
    { name: '电动螺丝刀', category: '电动工具', description: '充电式电动螺丝刀，多档位扭矩调节，家具组装好帮手。', price_per_day: 15, deposit: 100, location: '北京市西城区' },

    { name: '扳手套装', category: '手动工具', description: '专业级24件套筒扳手套装，汽修、家装必备工具。', price_per_day: 12, deposit: 80, location: '北京市朝阳区' },
    { name: '工具箱套装', category: '手动工具', description: '128件家用工具箱套装，包含螺丝刀、钳子、锤子、卷尺等常用工具。', price_per_day: 18, deposit: 120, location: '北京市丰台区' },
    { name: '电锯', category: '手动工具', description: '多功能手锯，适用于木材、塑料、金属切割，配备多种锯条。', price_per_day: 10, deposit: 60, location: '北京市东城区' },

    { name: '帐篷(4人)', category: '户外装备', description: '4人双层防雨帐篷，防风防暴雨，户外露营必备。', price_per_day: 35, deposit: 300, location: '北京市朝阳区' },
    { name: '登山包 60L', category: '户外装备', description: '60L大容量登山包，背负系统舒适，防水耐磨。', price_per_day: 20, deposit: 200, location: '北京市海淀区' },
    { name: '睡袋', category: '户外装备', description: '羽绒睡袋，舒适温度-5℃，轻便易携带。', price_per_day: 15, deposit: 150, location: '北京市西城区' },

    { name: '单反相机', category: '数码设备', description: '佳能全画幅单反相机，含24-70mm镜头，适合专业摄影。', price_per_day: 80, deposit: 5000, location: '北京市朝阳区' },
    { name: '投影仪', category: '数码设备', description: '1080P高清投影仪，家庭影院、商务会议两用。', price_per_day: 45, deposit: 1000, location: '北京市海淀区' },
    { name: '无人机', category: '数码设备', description: '大疆航拍无人机，4K高清摄像，智能返航。', price_per_day: 120, deposit: 3000, location: '北京市丰台区' },

    { name: '吸尘器', category: '清洁设备', description: '大功率家用吸尘器，多重过滤，吸力强劲。', price_per_day: 25, deposit: 300, location: '北京市朝阳区' },
    { name: '高压清洗机', category: '清洁设备', description: '高压水枪清洗机，洗车、清洁地面墙面效果好。', price_per_day: 30, deposit: 400, location: '北京市海淀区' },
    { name: '蒸汽拖把', category: '清洁设备', description: '高温蒸汽拖把，杀菌除螨，清洁更彻底。', price_per_day: 18, deposit: 200, location: '北京市西城区' },

    { name: '厨师机', category: '厨房用具', description: '多功能厨师机，揉面、打发、搅拌样样精通。', price_per_day: 30, deposit: 500, location: '北京市朝阳区' },
    { name: '电烤箱', category: '厨房用具', description: '32L大容量电烤箱，上下独立控温，烘焙好帮手。', price_per_day: 20, deposit: 300, location: '北京市丰台区' },
    { name: '破壁机', category: '厨房用具', description: '大功率破壁料理机，豆浆、果汁、浓汤一机搞定。', price_per_day: 15, deposit: 200, location: '北京市东城区' },
  ]

  const insertTool = db.prepare(`
    INSERT INTO tools (name, category, description, price_per_day, deposit, image_url, owner_id, location, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'available')
  `)

  const toolIds: number[] = []
  const imageBaseUrl = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?image_size=square&prompt='

  for (let i = 0; i < toolsData.length; i++) {
    const tool = toolsData[i]
    const ownerIdx = (i % (userIds.length - 1)) + 1
    const imagePrompt = encodeURIComponent(`${tool.category} ${tool.name} 产品图 白底 高清`)
    const imageUrl = imageBaseUrl + imagePrompt

    const result = insertTool.run(
      tool.name,
      tool.category,
      tool.description,
      tool.price_per_day,
      tool.deposit,
      imageUrl,
      userIds[ownerIdx],
      tool.location,
    )
    toolIds.push(result.lastInsertRowid as number)
  }
  console.log(`创建了 ${toolsData.length} 个工具`)

  console.log('创建工具可用时间段...')
  const insertSlot = db.prepare(`
    INSERT OR IGNORE INTO tool_available_slots (tool_id, date, is_available)
    VALUES (?, ?, 1)
  `)

  const today = new Date()
  const dates: string[] = []
  for (let i = 0; i < 60; i++) {
    const date = new Date(today)
    date.setDate(today.getDate() + i)
    dates.push(date.toISOString().split('T')[0])
  }

  const insertSlotsTx = db.transaction((toolIds: number[], dates: string[]) => {
    for (const toolId of toolIds) {
      for (const date of dates) {
        insertSlot.run(toolId, date)
      }
    }
  })
  insertSlotsTx(toolIds, dates)
  console.log(`为每个工具创建了 ${dates.length} 天的可用时间段`)

  console.log('创建订单数据...')
  function generateOrderNo(): string {
    const timestamp = Date.now().toString()
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
    return `ORD${timestamp}${random}`
  }

  const orderStatuses: ('pending' | 'confirmed' | 'completed' | 'cancelled')[] = ['pending', 'confirmed', 'completed', 'completed', 'completed', 'cancelled']

  const insertOrder = db.prepare(`
    INSERT INTO orders (order_no, user_id, tool_id, start_date, end_date, total_days, total_price, deposit, status, pickup_method, address, remark)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  const updateSlotStmt = db.prepare(`
    UPDATE tool_available_slots SET is_available = 0
    WHERE tool_id = ? AND date = ?
  `)

  const orders: { id: number; user_id: number; tool_id: number; status: string; start_date: string; end_date: string }[] = []

  for (let i = 0; i < 12; i++) {
    const userId = userIds[(i % (userIds.length - 1)) + 1]
    const toolIdx = i % toolIds.length
    const toolId = toolIds[toolIdx]
    const tool = toolsData[toolIdx]

    const startOffset = Math.floor(Math.random() * 30) + 1
    const days = Math.floor(Math.random() * 7) + 1
    const startDate = new Date(today)
    startDate.setDate(today.getDate() + startOffset)
    const endDate = new Date(startDate)
    endDate.setDate(startDate.getDate() + days - 1)

    const startDateStr = startDate.toISOString().split('T')[0]
    const endDateStr = endDate.toISOString().split('T')[0]
    const totalPrice = days * tool.price_per_day
    const status = orderStatuses[i % orderStatuses.length]

    const result = insertOrder.run(
      generateOrderNo(),
      userId,
      toolId,
      startDateStr,
      endDateStr,
      days,
      totalPrice,
      tool.deposit,
      status,
      i % 2 === 0 ? 'pickup' : 'delivery',
      i % 2 === 0 ? null : '北京市朝阳区某某小区',
      null,
    )

    if (status === 'confirmed' || status === 'completed') {
      for (let d = 0; d < days; d++) {
        const slotDate = new Date(startDate)
        slotDate.setDate(startDate.getDate() + d)
        updateSlotStmt.run(toolId, slotDate.toISOString().split('T')[0])
      }
    }

    orders.push({
      id: result.lastInsertRowid as number,
      user_id: userId,
      tool_id: toolId,
      status,
      start_date: startDateStr,
      end_date: endDateStr,
    })
  }
  console.log(`创建了 ${orders.length} 个订单`)

  console.log('创建评价数据...')
  const insertReview = db.prepare(`
    INSERT INTO reviews (order_id, user_id, tool_id, rating, content, images)
    VALUES (?, ?, ?, ?, ?, ?)
  `)

  const reviewContents = [
    '工具很新，用起来很顺手，下次还来租！',
    '服务态度很好，工具质量也不错，五星好评！',
    '性价比很高，租赁方便，推荐给大家。',
    '工具保养得很好，使用体验很棒。',
    '客服很耐心，解答了很多问题，点赞！',
    '交付及时，退还也很方便，体验不错。',
    '价格实惠，工具种类多，会继续光顾。',
  ]

  let reviewCount = 0
  const completedOrders = orders.filter(o => o.status === 'completed')
  for (let i = 0; i < completedOrders.length; i++) {
    const order = completedOrders[i]
    const rating = Math.floor(Math.random() * 2) + 4
    const content = reviewContents[i % reviewContents.length]

    insertReview.run(
      order.id,
      order.user_id,
      order.tool_id,
      rating,
      content,
      null,
    )
    reviewCount++
  }
  console.log(`创建了 ${reviewCount} 条评价`)

  console.log('创建信用记录数据...')
  const insertCreditRecord = db.prepare(`
    INSERT INTO credit_records (user_id, type, amount, reason, order_id, balance_after)
    VALUES (?, ?, ?, ?, ?, ?)
  `)

  for (let i = 1; i < userIds.length; i++) {
    const userId = userIds[i]
    const initialScore = 100

    insertCreditRecord.run(
      userId,
      'deposit',
      100,
      '初始信用分',
      null,
      initialScore,
    )

    if (i % 2 === 0) {
      insertCreditRecord.run(
        userId,
        'deduct',
        5,
        '订单逾期',
        orders[i % orders.length].id,
        initialScore - 5,
      )
    }
  }
  console.log('创建了信用记录')

  console.log('')
  console.log('========================================')
  console.log('  数据初始化完成！')
  console.log('========================================')
  console.log(`  用户数: ${users.length}`)
  console.log(`  工具数: ${toolsData.length}`)
  console.log(`  订单数: ${orders.length}`)
  console.log(`  评价数: ${reviewCount}`)
  console.log('')
  console.log('  默认账号:')
  console.log('  管理员: admin@example.com / 123456')
  console.log('  普通用户: zhangsan@example.com / 123456')
  console.log('========================================')
}

seed().catch((err) => {
  console.error('数据初始化失败:', err)
  process.exit(1)
})
