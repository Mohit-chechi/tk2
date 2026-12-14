import { connectDB } from "@/lib/db"
import { Order, Product } from "@/lib/models"
import ReportsClient from "./reports-client"

export default async function ReportsPage() {
  await connectDB();

  const [revenueData, monthlyData, topCategoriesData, totalOrders] = await Promise.all([
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: "$estimatedTotal" } } }
    ]),
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { 
          _id: { $month: "$createdAt" }, 
          revenue: { $sum: "$estimatedTotal" }
      }},
      { $sort: { _id: 1 } }
    ]),
    // Aggregate top categories by looking up Product categories from order items
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $unwind: "$items" },
      { $lookup: {
          from: "products",
          localField: "items.productId",
          foreignField: "_id",
          as: "product"
      }},
      { $unwind: "$product" },
      { $lookup: {
          from: "categories",
          localField: "product.category",
          foreignField: "_id",
          as: "category"
      }},
      { $unwind: "$category" },
      { $group: {
          _id: "$category.name",
          value: { $sum: "$items.subtotal" }
      }},
      { $sort: { value: -1 } },
      { $limit: 4 }
    ]),
    Order.countDocuments({ status: { $ne: 'cancelled' } })
  ]);

  const totalSales = revenueData[0]?.total || 0;
  const avgOrderValue = totalOrders > 0 ? Math.round(totalSales / totalOrders) : 0;
  
  const performanceMetrics = [
    { label: "Conversion Rate", value: "3.24%", change: "N/A", isPositive: true },
    { label: "Avg Order Value", value: `₹${avgOrderValue.toLocaleString('en-IN')}`, change: "Live", isPositive: true },
    { label: "Total Revenue", value: `₹${totalSales.toLocaleString('en-IN')}`, change: "Live", isPositive: true },
    { label: "Total Orders", value: totalOrders.toLocaleString('en-IN'), change: "Live", isPositive: true },
  ];

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const formattedMonthlyData = months.map((month, index) => {
    const monthRecord = monthlyData.find((d: any) => d._id === index + 1);
    return {
      month,
      thisYear: monthRecord?.revenue || 0,
    }
  });

  const colors = ["#B4D4A5", "#3D3D3D", "#6B7280", "#D1D5DB"];
  const formattedCategoryData = topCategoriesData.map((cat: any, index: number) => ({
    name: cat._id,
    value: cat.value,
    color: colors[index % colors.length]
  }));

  return <ReportsClient 
    performanceMetrics={performanceMetrics} 
    revenueComparisonData={formattedMonthlyData} 
    salesByCategory={formattedCategoryData} 
  />
}
