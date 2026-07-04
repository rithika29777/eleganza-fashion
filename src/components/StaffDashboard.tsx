/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { RefreshCw, Package, Truck, Check, Search, Filter, ClipboardList, Info } from 'lucide-react';
import { Order, OrderStatus, Product } from '../types';

interface StaffDashboardProps {
  token: string;
  products: Product[];
  onRefreshProducts: () => void;
}

export default function StaffDashboard({ token, products, onRefreshProducts }: StaffDashboardProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  
  // Status editing overlay/inline state
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [newStatus, setNewStatus] = useState<OrderStatus>(OrderStatus.PENDING);
  const [trkNum, setTrkNum] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.orders) {
        setOrders(data.orders);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [token]);

  const handleUpdateStatus = async (orderId: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status: newStatus,
          trackingNumber: trkNum || undefined
        })
      });
      if (res.ok) {
        setUpdatingOrderId(null);
        setTrkNum('');
        fetchOrders();
        onRefreshProducts(); // Refresh stock in frontend if order statuses alter stock release
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenUpdate = (order: Order) => {
    setUpdatingOrderId(order.id);
    setNewStatus(order.status);
    setTrkNum(order.trackingNumber || '');
  };

  // Filter orders
  const filteredOrders = orders.filter(o => {
    const matchesSearch = o.id.includes(searchQuery) || o.customerName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'All' || o.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  // Basic stats for stock warnings
  const lowStockProducts = products.filter(p => p.stock <= 3);

  return (
    <div className="space-y-8 font-sans text-neutral-600">
      
      {/* Title */}
      <div className="border-b border-[#EAD0A1]/60 pb-5">
        <h2 className="font-serif text-2xl text-[#4A0E1C] font-semibold tracking-wide">
          Inventory & Order Fulfillment Console
        </h2>
        <p className="text-xs text-neutral-500 mt-0.5">
          Process royal wedding orders, append Indian post tracking numbers, and audit safety stock levels.
        </p>
      </div>

      {/* Critical Stock Alert Banner */}
      {lowStockProducts.length > 0 && (
        <div className="bg-amber-50 border-l-4 border-amber-500 rounded p-4 flex gap-3 text-xs text-amber-900 shadow-xs">
          <Info className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold uppercase tracking-wider mb-1">
              Safety Stock Warnings ({lowStockProducts.length} Items)
            </h4>
            <p className="leading-relaxed">
              The following premium hand-woven designs have 3 or fewer items left in the Coimbatore repository. Arrange loom restock:
            </p>
            <ul className="list-disc list-inside mt-2 font-mono space-y-1 text-amber-800">
              {lowStockProducts.map(p => (
                <li key={p.id}>
                  {p.name} ({p.category}) — <strong className="text-amber-900">{p.stock} units left</strong>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Grid: Stats Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white border border-[#EAD0A1]/60 rounded-lg p-4 flex items-center justify-between shadow-xs">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold">Pending Fulfillment</p>
            <h4 className="text-2xl font-bold text-[#4A0E1C] font-mono mt-1">
              {orders.filter(o => o.status === OrderStatus.PENDING || o.status === OrderStatus.PROCESSING).length}
            </h4>
          </div>
          <div className="bg-[#4A0E1C]/5 p-2.5 rounded-full text-[#4A0E1C]"><ClipboardList className="h-4.5 w-4.5" /></div>
        </div>

        <div className="bg-white border border-[#EAD0A1]/60 rounded-lg p-4 flex items-center justify-between shadow-xs">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold">Active Shipments</p>
            <h4 className="text-2xl font-bold text-blue-700 font-mono mt-1">
              {orders.filter(o => o.status === OrderStatus.SHIPPED).length}
            </h4>
          </div>
          <div className="bg-blue-50 p-2.5 rounded-full text-blue-700"><Truck className="h-4.5 w-4.5" /></div>
        </div>

        <div className="bg-white border border-[#EAD0A1]/60 rounded-lg p-4 flex items-center justify-between shadow-xs">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold">Completed Orders</p>
            <h4 className="text-2xl font-bold text-emerald-700 font-mono mt-1">
              {orders.filter(o => o.status === OrderStatus.DELIVERED).length}
            </h4>
          </div>
          <div className="bg-emerald-50 p-2.5 rounded-full text-emerald-700"><Check className="h-4.5 w-4.5" /></div>
        </div>
      </div>

      {/* Orders Audit and Management Section */}
      <div className="bg-white border border-[#EAD0A1]/60 rounded-lg shadow-xs">
        
        {/* Filter Controls Bar */}
        <div className="bg-[#FCF9F2]/60 p-4 border-b border-[#EAD0A1]/60 flex flex-col sm:flex-row gap-4 justify-between items-center text-xs">
          
          <div className="flex items-center gap-2 w-full sm:w-auto relative">
            <Search className="absolute left-3 text-neutral-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search Order ID or customer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white border border-[#EAD0A1]/60 rounded-full py-1.5 pl-9 pr-4 w-full sm:w-60 focus:outline-none focus:border-[#4A0E1C]"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-end">
            <Filter className="text-neutral-400 h-4 w-4" />
            <span className="font-semibold text-neutral-500 uppercase tracking-wider">Status:</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-white border border-[#EAD0A1]/60 rounded py-1 px-2 focus:outline-none"
            >
              <option value="All">All Transactions</option>
              {Object.values(OrderStatus).map(st => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
            
            <button
              onClick={fetchOrders}
              className="p-1.5 bg-white border border-[#EAD0A1]/60 rounded text-[#4A0E1C] hover:bg-[#FCF9F2] cursor-pointer"
              title="Refresh Orders"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>

        </div>

        {/* Orders Table */}
        {loading ? (
          <div className="text-center py-16">
            <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-[#4A0E1C]" />
            Fetching order lists...
          </div>
        ) : filteredOrders.length > 0 ? (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left">
              <thead className="bg-[#FCF9F2] text-[#4A0E1C] font-semibold border-b border-[#EAD0A1]/60">
                <tr>
                  <th className="p-3.5">Order ID</th>
                  <th className="p-3.5">Recipient Details</th>
                  <th className="p-3.5">Garments</th>
                  <th className="p-3.5">Bill Amount</th>
                  <th className="p-3.5">Tracking Code</th>
                  <th className="p-3.5">Fulfillment</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 font-sans">
                {filteredOrders.map(order => (
                  <tr key={order.id} className="hover:bg-neutral-50/30">
                    
                    {/* ID */}
                    <td className="p-3.5 font-mono font-bold text-[#4A0E1C]">
                      {order.id}
                    </td>

                    {/* Customer */}
                    <td className="p-3.5">
                      <p className="font-semibold text-[#4A0E1C]">{order.customerName}</p>
                      <p className="text-[10px] text-neutral-400 mt-0.5">{order.customerPhone}</p>
                      <p className="text-[10px] text-neutral-500 mt-0.5 truncate max-w-[200px]" title={order.shippingAddress}>
                        {order.shippingAddress}
                      </p>
                    </td>

                    {/* Items */}
                    <td className="p-3.5">
                      <div className="space-y-1 max-w-[180px]">
                        {order.items.map((it, idx) => (
                          <p key={idx} className="font-medium truncate text-neutral-700">
                            {it.name} <span className="text-neutral-400 font-mono text-[10px]">({it.size}/{it.color}) x{it.quantity}</span>
                          </p>
                        ))}
                      </div>
                    </td>

                    {/* Amount */}
                    <td className="p-3.5 font-mono">
                      <p className="font-bold text-[#4A0E1C]">₹{order.total.toLocaleString('en-IN')}</p>
                      <p className="text-[10px] text-neutral-400 uppercase tracking-widest font-semibold mt-0.5">{order.paymentMethod}</p>
                    </td>

                    {/* Tracking */}
                    <td className="p-3.5 font-mono text-[11px] text-neutral-500">
                      {order.trackingNumber ? (
                        <span className="bg-neutral-100 py-0.5 px-1.5 rounded text-neutral-700 font-semibold">{order.trackingNumber}</span>
                      ) : (
                        <span className="italic text-neutral-400">Not assigned</span>
                      )}
                    </td>

                    {/* Status badge */}
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        order.status === OrderStatus.DELIVERED ? 'bg-emerald-100 text-emerald-800' :
                        order.status === OrderStatus.SHIPPED ? 'bg-blue-100 text-blue-800' :
                        order.status === OrderStatus.PROCESSING ? 'bg-indigo-100 text-indigo-800' :
                        order.status === OrderStatus.CANCELLED ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {order.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="p-3.5 text-right">
                      {updatingOrderId === order.id ? (
                        <div className="space-y-2 inline-block text-left bg-[#FCF9F2] p-2.5 rounded border border-[#EAD0A1] shadow-xs w-48">
                          <div>
                            <label className="block text-[9px] font-bold text-[#4A0E1C] uppercase tracking-wider mb-1">Set Status</label>
                            <select
                              value={newStatus}
                              onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
                              className="bg-white border rounded py-1 px-1.5 w-full text-xs"
                            >
                              {Object.values(OrderStatus).map(st => (
                                <option key={st} value={st}>{st}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold text-[#4A0E1C] uppercase tracking-wider mb-1">Tracking Code</label>
                            <input
                              type="text"
                              value={trkNum}
                              onChange={(e) => setTrkNum(e.target.value)}
                              placeholder="ELG-TRK-XXXX"
                              className="bg-white border rounded py-1 px-1.5 w-full text-xs font-mono"
                            />
                          </div>
                          <div className="flex gap-2 justify-end pt-1">
                            <button
                              onClick={() => setUpdatingOrderId(null)}
                              className="text-[10px] px-2 py-1 border rounded hover:bg-neutral-100"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(order.id)}
                              className="text-[10px] px-2.5 py-1 bg-[#4A0E1C] text-[#EAD0A1] rounded font-semibold"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleOpenUpdate(order)}
                          className="bg-[#4A0E1C] hover:bg-[#601224] text-[#EAD0A1] border border-[#EAD0A1] py-1 px-3 rounded font-semibold uppercase tracking-wider text-[10px] cursor-pointer"
                        >
                          Fulfill / Edit
                        </button>
                      )}
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 text-neutral-500 font-sans text-xs">
            No customer orders matching the active criteria were located.
          </div>
        )}

      </div>

    </div>
  );
}
