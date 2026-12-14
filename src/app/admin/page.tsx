import { connectDB } from "@/lib/db"
import { Order, Product, User } from "@/lib/models"
import { MetricCard } from "@/components/dashboard/metric-card"
import { PageHeader } from "@/components/dashboard/page-header"
import { ProfitChart } from "@/components/dashboard/profit-chart"
import { CustomerOrders } from "@/components/dashboard/customer-orders"
import { TopProducts } from "@/components/dashboard/top-products"
import { SalesMap } from "@/components/dashboard/sales-map"
import { Button } from "@/components/ui/button"
import { Calendar, Upload, DollarSign, ShoppingCart, Users, RotateCcw } from "lucide-react"

export default async function DashboardPage() {
  await connectDB();

  const [totalOrders, totalProducts, totalCustomers, revenueData, topProductsData, monthlyData, regionData] = await Promise.all([
    Order.countDocuments(),
    Product.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: "$estimatedTotal" } } }
    ]),
    Product.find().populate('category').limit(5).lean(),
    // Monthly aggregation for Profit/Orders
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { 
          _id: { $month: "$createdAt" }, 
          sales: { $sum: "$estimatedTotal" },
          revenue: { $sum: { $multiply: ["$estimatedTotal", 0.8] } }, // Assuming 20% cost for demo purposes since we don't track raw cost yet
          orders: { $sum: 1 }
      }},
      { $sort: { _id: 1 } }
    ]),
    // Regional aggregation
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: {
          _id: "$shippingAddress.state",
          value: { $sum: "$estimatedTotal" }
      }},
      { $sort: { value: -1 } },
      { $limit: 4 }
    ])
  ]);

  const totalRevenue = revenueData[0]?.total || 0;
  
  const formattedTopProducts = topProductsData.map((p: any) => ({
    name: p.name,
    category: p.category?.name || p.category?.toString() || "Uncategorized",
    price: `₹${p.pricePerUnit?.toLocaleString('en-IN') || 0}`,
    image: p.images?.[0] || "/placeholder.svg"
  }));

  // Format Monthly Data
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

  // Format Regional Data
  const colors = ["#3b82f6", "#22c55e", "#8b5cf6", "#f97316"];
  const formattedRegionData = regionData.map((region: any, index: number) => ({
    country: region._id || "Unknown",
    value: region.value,
    color: colors[index % colors.length]
  }));

  return (
    <>
      <PageHeader
        title="Welcome, Admin 👋"
        description="An overview of customer insights, sales performance, and revenue analytics."
      >
        <Button variant="outline" className="flex items-center gap-2 bg-transparent text-sm">
          <Calendar className="w-4 h-4" />
          This Week
        </Button>
        <Button variant="outline" className="flex items-center gap-2 bg-transparent">
          <Upload className="w-4 h-4" />
          Export Report
        </Button>
      </PageHeader>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard 
          title="Total Revenue" 
          value={`₹${totalRevenue.toLocaleString('en-IN')}`} 
          change="+0%" 
          isPositiveOutcome={true} 
          icon={DollarSign} 
        />
        <MetricCard 
          title="Total Orders" 
          value={totalOrders.toLocaleString('en-IN')} 
          change="+0%" 
          isPositiveOutcome={true} 
          icon={ShoppingCart} 
        />
        <MetricCard 
          title="Active Customers" 
          value={totalCustomers.toLocaleString('en-IN')} 
          change="+0%" 
          isPositiveOutcome={true} 
          icon={Users} 
        />
        <MetricCard 
          title="Total Products" 
          value={totalProducts.toLocaleString('en-IN')} 
          change="+0%" 
          isPositiveOutcome={true} 
          icon={RotateCcw} 
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-2">
          <ProfitChart data={formattedMonthlyData} />
        </div>
        <div>
          <TopProducts products={formattedTopProducts} />
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="h-full">
          <CustomerOrders data={formattedMonthlyData} />
        </div>
        <div className="lg:col-span-2 h-full">
          <SalesMap data={formattedRegionData} />
        </div>
      </div>
    </>
  )
}
