import { connectDB } from "@/lib/db"
import { Order } from "@/lib/models"
import OrdersClient from "./orders-client"
import { Suspense } from "react"
import Loading from "./loading"

export default async function OrdersPage() {
  await connectDB();
  const dbOrders = await Order.find().sort({ createdAt: -1 }).limit(100).lean();
  
  // Format orders for the client component
  const formattedOrders = dbOrders.map((o: any) => ({
     id: o.orderId,
     customer: o.customerName,
     email: o.customerEmail || 'No email provided',
     items: o.items.length,
     total: `₹${o.estimatedTotal.toLocaleString('en-IN')}`,
     status: o.status === 'placed' ? 'Pending' : 
             o.status === 'acknowledged' ? 'Processing' : 
             o.status === 'fulfilled' ? 'Completed' : 'Cancelled',
     date: new Date(o.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }),
     payment: 'WhatsApp / UPI'
  }));

  const stats = {
     total: await Order.countDocuments(),
     processing: await Order.countDocuments({ status: 'acknowledged' }),
     shipped: await Order.countDocuments({ status: 'fulfilled' }),
     completed: await Order.countDocuments({ status: 'fulfilled' })
  };

  return (
    <Suspense fallback={<Loading />}>
      <OrdersClient orders={formattedOrders} stats={stats} />
    </Suspense>
  )
}
