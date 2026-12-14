import { connectDB } from "@/lib/db"
import { User, Order } from "@/lib/models"
import CustomersClient from "./customers-client"
import { Suspense } from "react"
import Loading from "./loading"

export default async function CustomersPage() {
  await connectDB();
  
  const [dbUsers, customerOrders] = await Promise.all([
    User.find({ role: 'customer' }).lean(),
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: "$customerEmail", count: { $sum: 1 }, total: { $sum: "$estimatedTotal" } } }
    ])
  ]);

  const orderMap = customerOrders.reduce((acc: any, curr: any) => {
    acc[curr._id] = curr;
    return acc;
  }, {});

  let totalSpent = 0;
  let vipCount = 0;
  let activeCount = 0;
  let newCount = 0;
  let inactiveCount = 0;

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  let newThisMonth = 0;

  const formattedCustomers = dbUsers.map((c: any) => {
     const stats = orderMap[c.email] || { count: 0, total: 0 };
     totalSpent += stats.total;
     
     if (new Date(c.createdAt) >= startOfMonth) newThisMonth++;

     const status = stats.count > 5 ? 'VIP' : stats.count > 0 ? 'Active' : 'New';
     
     if (status === 'VIP') vipCount++;
     else if (status === 'Active') activeCount++;
     else newCount++; // Assuming 0 orders = new

     return {
        id: c._id.toString(),
        name: c.name,
        email: c.email,
        orders: stats.count,
        spent: `₹${stats.total.toLocaleString('en-IN')}`,
        status,
        joined: new Date(c.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
     }
  });

  const total = formattedCustomers.length || 1;
  const returningCount = vipCount + activeCount;

  const stats = {
    total: dbUsers.length,
    newThisMonth,
    returningPercent: ((returningCount / total) * 100).toFixed(1),
    avgLtv: Math.round(totalSpent / total),
    segments: [
      { name: "VIP Customers", count: vipCount, percentage: ((vipCount/total)*100).toFixed(1), color: "bg-amber-500" },
      { name: "Active Customers", count: activeCount, percentage: ((activeCount/total)*100).toFixed(1), color: "bg-[var(--color-accent)]" },
      { name: "New Customers", count: newCount, percentage: ((newCount/total)*100).toFixed(1), color: "bg-blue-500" },
    ]
  };

  return (
    <Suspense fallback={<Loading />}>
      <CustomersClient customers={formattedCustomers} stats={stats} />
    </Suspense>
  )
}
