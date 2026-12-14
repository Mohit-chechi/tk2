"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import { PageHeader } from "@/components/dashboard/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Search, Plus, Users, UserPlus, UserCheck, Mail } from "lucide-react"

export default function CustomersClient({ customers, stats }: { customers: any[], stats: any }) {
  const [searchQuery, setSearchQuery] = useState("")

  const filteredCustomers = customers.filter(
    (customer) =>
      customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getStatusColor = (status: string) => {
    switch (status) {
      case "VIP":
        return "bg-amber-100 text-amber-800"
      case "Active":
        return "bg-green-100 text-green-800"
      case "New":
        return "bg-blue-100 text-blue-800"
      case "Inactive":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <>
      <PageHeader
        title="Customers"
        description="Manage and view your customer base."
      >
        <Button className="flex items-center gap-2 bg-foreground text-background hover:bg-foreground/90">
          <Plus className="w-4 h-4" />
          Add Customer
        </Button>
      </PageHeader>

      {/* Customer Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="bg-card border border-border">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Total Customers</span>
              <div className="p-2 bg-muted rounded-lg">
                <Users className="w-4 h-4 text-muted-foreground" />
              </div>
            </div>
            <p className="text-3xl font-semibold">{stats.total.toLocaleString('en-IN')}</p>
            <p className="text-xs text-[var(--color-positive)] mt-1">+0% WoW</p>
          </CardContent>
        </Card>
        <Card className="bg-card border border-border">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">New This Month</span>
              <div className="p-2 bg-muted rounded-lg">
                <UserPlus className="w-4 h-4 text-muted-foreground" />
              </div>
            </div>
            <p className="text-3xl font-semibold">{stats.newThisMonth.toLocaleString('en-IN')}</p>
            <p className="text-xs text-[var(--color-positive)] mt-1">vs last month</p>
          </CardContent>
        </Card>
        <Card className="bg-card border border-border">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Returning Customers</span>
              <div className="p-2 bg-muted rounded-lg">
                <UserCheck className="w-4 h-4 text-muted-foreground" />
              </div>
            </div>
            <p className="text-3xl font-semibold">{stats.returningPercent}%</p>
            <p className="text-xs text-[var(--color-positive)] mt-1">vs last month</p>
          </CardContent>
        </Card>
        <Card className="bg-card border border-border">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Avg. Lifetime Value</span>
              <div className="p-2 bg-muted rounded-lg">
                <Mail className="w-4 h-4 text-muted-foreground" />
              </div>
            </div>
            <p className="text-3xl font-semibold">₹{stats.avgLtv.toLocaleString('en-IN')}</p>
            <p className="text-xs text-[var(--color-positive)] mt-1">vs last month</p>
          </CardContent>
        </Card>
      </div>

      {/* Customer Segments & List */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Segments */}
        <Card className="bg-card border border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Customer Segments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.segments.map((segment: any) => (
                <div key={segment.name}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm">{segment.name}</span>
                    <span className="text-sm font-medium">{segment.count}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${segment.color}`}
                      style={{ width: `${segment.percentage}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{segment.percentage}%</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Customer List */}
        <Card className="lg:col-span-3 bg-card border border-border">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-medium">All Customers</CardTitle>
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search customers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Customer</th>
                    <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Status</th>
                    <th className="text-right py-3 px-2 text-sm font-medium text-muted-foreground">Orders</th>
                    <th className="text-right py-3 px-2 text-sm font-medium text-muted-foreground">Total Spent</th>
                    <th className="text-right py-3 px-2 text-sm font-medium text-muted-foreground">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCustomers.length > 0 ? filteredCustomers.map((customer) => (
                    <tr key={customer.id} className="border-b border-border last:border-0 hover:bg-muted/50 cursor-pointer">
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            <AvatarFallback>{customer.name.split(" ").map((n: string) => n[0]).join("")}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium">{customer.name}</p>
                            <p className="text-xs text-muted-foreground">{customer.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-2">
                        <Badge variant="secondary" className={getStatusColor(customer.status)}>
                          {customer.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-2 text-sm text-right">{customer.orders}</td>
                      <td className="py-3 px-2 text-sm text-right font-medium">{customer.spent}</td>
                      <td className="py-3 px-2 text-sm text-right text-muted-foreground">{customer.joined}</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-muted-foreground">
                        No customers found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
