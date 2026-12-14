import { connectDB } from "@/lib/db"
import { Order, Product } from "@/lib/models"
import SalesClient from "./sales-client"

export default async function SalesPage() {
  await connectDB();

  const [revenueData, topProductsData, monthlyData, totalOrders] = await Promise.all([
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: "$estimatedTotal" } } }
    ]),
    Product.find().populate('category').limit(5).lean(),
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { 
          _id: { $month: "$createdAt" }, 
          sales: { $sum: "$estimatedTotal" },
          revenue: { $sum: { $multiply: ["$estimatedTotal", 0.8] } }, // Assuming 20% cost margin
          orders: { $sum: 1 }
      }},
      { $sort: { _id: 1 } }
    ]),
    Order.countDocuments({ status: { $ne: 'cancelled' } })
  ]);

  const totalSales = revenueData[0]?.total || 0;
  const avgOrderValue = totalOrders > 0 ? Math.round(totalSales / totalOrders) : 0;
  
  const stats = {
    totalSales,
    avgOrderValue,
  };

  const formattedTopProducts = topProductsData.map((p: any) => ({
    name: p.name,
    category: p.category?.name || p.category?.toString() || "Uncategorized",
    price: `₹${p.pricePerUnit?.toLocaleString('en-IN') || 0}`,
    sales: p.isInStock ? "Yes" : "No",
    image: p.images?.[0] || "/placeholder.svg"
  }));

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const formattedMonthlyData = months.map((month, index) => {
    const monthRecord = monthlyData.find((d: any) => d._id === index + 1);
    return {
      month,
      sales: monthRecord?.sales || 0,
      revenue: monthRecord?.revenue || 0,
      orders: monthRecord?.orders || 0
    }
  });

  return <SalesClient stats={stats} monthlyData={formattedMonthlyData} topProducts={formattedTopProducts} />
}
