'use client';
import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { formatPrice } from '@/lib/utils';
import { motion } from 'framer-motion';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Link from 'next/link';
import { ArrowDownTrayIcon, PrinterIcon } from '@heroicons/react/24/outline';

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  processing: 'bg-blue-100 text-blue-700 border-blue-200',
  shipped: 'bg-purple-100 text-purple-700 border-purple-200',
  delivered: 'bg-green-100 text-green-700 border-green-200',
  cancelled: 'bg-red-100 text-red-700 border-red-200',
  refunded: 'bg-gray-100 text-gray-700 border-gray-200',
};

const statusSteps = ['pending', 'processing', 'shipped', 'delivered'];

// Invoice component (rendered off-screen for print/download)
function Invoice({ order, items, address }) {
  return (
    <div id="invoice-content" style={{ fontFamily: 'Arial, sans-serif', maxWidth: '700px', margin: '0 auto', padding: '40px', color: '#1A1A1A' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '40px', borderBottom: '3px solid #C9A84C', paddingBottom: '24px' }}>
        <div>
          <h1 style={{ margin: '0 0 4px', fontSize: '32px', color: '#C9A84C', fontWeight: 'bold' }}>LuxeJewels</h1>
          <p style={{ margin: '0', fontSize: '12px', color: '#666' }}>Premium Jewellery</p>
          <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#666' }}>123 Jewellery Street, Lahore, Pakistan</p>
          <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#666' }}>info@luxejewels.com | +92 300 1234567</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <h2 style={{ margin: '0 0 8px', fontSize: '24px', color: '#1A1A1A' }}>INVOICE</h2>
          <p style={{ margin: '2px 0', fontSize: '13px' }}><strong>Order #:</strong> {order.order_number}</p>
          <p style={{ margin: '2px 0', fontSize: '13px' }}><strong>Date:</strong> {new Date(order.created_at).toLocaleDateString('en-PK', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          <p style={{ margin: '2px 0', fontSize: '13px' }}>
            <strong>Status:</strong>
            <span style={{ marginLeft: '6px', padding: '2px 10px', borderRadius: '20px', background: '#FFF8E7', color: '#C9A84C', fontWeight: 'bold', fontSize: '12px', textTransform: 'capitalize' }}>
              {order.status}
            </span>
          </p>
        </div>
      </div>

      {/* Bill To */}
      {address && (
        <div style={{ marginBottom: '32px' }}>
          <h3 style={{ margin: '0 0 10px', fontSize: '13px', color: '#999', textTransform: 'uppercase', letterSpacing: '1px' }}>Bill To</h3>
          <p style={{ margin: '2px 0', fontWeight: 'bold', fontSize: '15px' }}>{address.name}</p>
          {address.phone && <p style={{ margin: '2px 0', fontSize: '13px', color: '#555' }}>{address.phone}</p>}
          <p style={{ margin: '2px 0', fontSize: '13px', color: '#555' }}>{address.address}</p>
          <p style={{ margin: '2px 0', fontSize: '13px', color: '#555' }}>{address.city}, {address.state} {address.postal_code}</p>
          <p style={{ margin: '2px 0', fontSize: '13px', color: '#555' }}>{address.country || 'Pakistan'}</p>
        </div>
      )}

      {/* Items Table */}
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '24px' }}>
        <thead>
          <tr style={{ background: '#1A1A1A', color: '#fff' }}>
            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>#</th>
            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Item</th>
            <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Qty</th>
            <th style={{ padding: '12px 16px', textAlign: 'right', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Unit Price</th>
            <th style={{ padding: '12px 16px', textAlign: 'right', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {items?.map((item, i) => (
            <tr key={i} style={{ borderBottom: '1px solid #f0f0f0', background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
              <td style={{ padding: '12px 16px', fontSize: '13px', color: '#666' }}>{i + 1}</td>
              <td style={{ padding: '12px 16px', fontSize: '13px' }}>{item.product_name}</td>
              <td style={{ padding: '12px 16px', fontSize: '13px', textAlign: 'center' }}>{item.quantity}</td>
              <td style={{ padding: '12px 16px', fontSize: '13px', textAlign: 'right' }}>PKR {Number(item.price).toLocaleString()}</td>
              <td style={{ padding: '12px 16px', fontSize: '13px', textAlign: 'right', fontWeight: 'bold' }}>PKR {Number(item.total).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '40px' }}>
        <div style={{ width: '260px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #eee', fontSize: '13px' }}>
            <span style={{ color: '#666' }}>Subtotal</span>
            <span>PKR {Number(order.subtotal).toLocaleString()}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #eee', fontSize: '13px' }}>
            <span style={{ color: '#666' }}>Shipping</span>
            <span style={{ color: order.shipping_cost == 0 ? '#16a34a' : '#1A1A1A' }}>
              {order.shipping_cost == 0 ? 'FREE' : `PKR ${Number(order.shipping_cost).toLocaleString()}`}
            </span>
          </div>
          {order.discount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #eee', fontSize: '13px', color: '#16a34a' }}>
              <span>Discount</span>
              <span>-PKR {Number(order.discount).toLocaleString()}</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 16px', background: '#1A1A1A', borderRadius: '8px', marginTop: '8px' }}>
            <span style={{ color: '#fff', fontWeight: 'bold', fontSize: '15px' }}>Total</span>
            <span style={{ color: '#C9A84C', fontWeight: 'bold', fontSize: '18px' }}>PKR {Number(order.total).toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Payment info */}
      <div style={{ background: '#FFF8E7', border: '1px solid #C9A84C', borderRadius: '8px', padding: '16px', marginBottom: '32px' }}>
        <p style={{ margin: '0', fontSize: '13px' }}>
          <strong>Payment Method:</strong> {order.payment_method?.toUpperCase() || 'COD'} &nbsp;|&nbsp;
          <strong>Payment Status:</strong> <span style={{ textTransform: 'capitalize', color: order.payment_status === 'paid' ? '#16a34a' : '#d97706' }}>{order.payment_status}</span>
        </p>
      </div>

      {/* Footer */}
      <div style={{ textAlign: 'center', borderTop: '1px solid #eee', paddingTop: '24px' }}>
        <p style={{ margin: '0 0 4px', fontSize: '14px', color: '#C9A84C', fontWeight: 'bold' }}>Thank you for shopping with LuxeJewels!</p>
        <p style={{ margin: '0', fontSize: '12px', color: '#999' }}>For queries: info@luxejewels.com | +92 300 1234567</p>
      </div>
    </div>
  );
}

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then(r => r.json())
      .then(d => { if (d.order) setOrder(d.order); else setError('Order not found'); })
      .catch(() => setError('Failed to load order'))
      .finally(() => setLoading(false));
  }, [id]);

  const handlePrint = () => window.print();

  const handleDownloadPDF = async () => {
    setDownloading(true);
    try {
      // Use browser print-to-PDF via a hidden iframe
      const invoiceEl = document.getElementById('invoice-content');
      const printWindow = window.open('', '_blank', 'width=800,height=900');
      printWindow.document.write(`
        <!DOCTYPE html><html><head>
        <title>Invoice - ${order.order_number}</title>
        <style>
          body { margin: 0; padding: 0; }
          @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
        </style>
        </head><body>${invoiceEl.outerHTML}</body></html>
      `);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => { printWindow.print(); setDownloading(false); }, 500);
    } catch {
      setDownloading(false);
    }
  };

  if (loading) return (
    <>
      <Navbar />
      <main className="pt-[104px] min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </main>
      <Footer />
    </>
  );

  if (error || !order) return (
    <>
      <Navbar />
      <main className="pt-[104px] min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-5xl mb-4">📦</p>
          <p className="text-gray-500 mb-4">{error || 'Order not found'}</p>
          <Link href="/orders" className="btn-gold px-6 py-2.5 rounded-full text-sm font-semibold inline-block">Back to Orders</Link>
        </div>
      </main>
      <Footer />
    </>
  );

  const shippingAddress = typeof order.shipping_address === 'string'
    ? JSON.parse(order.shipping_address || '{}')
    : (order.shipping_address || {});

  const currentStep = statusSteps.indexOf(order.status);

  return (
    <>
      <Navbar />

      {/* Hidden invoice for print/PDF */}
      <div className="hidden print:block">
        <Invoice order={order} items={order.items} address={shippingAddress} />
      </div>

      <main className="pt-[104px] min-h-screen bg-gray-50 print:hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <Link href="/orders" className="text-sm text-[#C9A84C] hover:underline mb-2 inline-block">← Back to Orders</Link>
              <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'var(--font-playfair)' }}>
                Order #{order.order_number}
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                {new Date(order.created_at).toLocaleDateString('en-PK', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <span className={`px-4 py-1.5 rounded-full text-sm font-medium border capitalize ${statusColors[order.status] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                {order.status}
              </span>
              <button onClick={handlePrint}
                className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">
                <PrinterIcon className="w-4 h-4" /> Print
              </button>
              <button onClick={handleDownloadPDF} disabled={downloading}
                className="flex items-center gap-2 btn-gold px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-60">
                <ArrowDownTrayIcon className="w-4 h-4" />
                {downloading ? 'Opening...' : 'Download Invoice'}
              </button>
            </div>
          </div>

          {/* Progress tracker */}
          {!['cancelled', 'refunded'].includes(order.status) && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-sm p-6 mb-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-5">Order Progress</h2>
              <div className="flex items-center justify-between relative">
                <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-200 z-0">
                  <div className="h-full bg-[#C9A84C] transition-all duration-700"
                    style={{ width: currentStep >= 0 ? `${(currentStep / (statusSteps.length - 1)) * 100}%` : '0%' }} />
                </div>
                {statusSteps.map((step, i) => (
                  <div key={step} className="relative z-10 flex flex-col items-center gap-2">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${i <= currentStep ? 'bg-[#C9A84C] border-[#C9A84C] text-white' : 'bg-white border-gray-200 text-gray-400'}`}>
                      {i < currentStep ? '✓' : i + 1}
                    </div>
                    <span className={`text-xs capitalize hidden sm:block ${i <= currentStep ? 'text-[#C9A84C] font-medium' : 'text-gray-400'}`}>{step}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Items */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h2 className="text-base font-bold text-gray-900 mb-4">Items ({order.items?.length || 0})</h2>
                <div className="space-y-4">
                  {order.items?.map((item, i) => (
                    <div key={i} className="flex gap-4 items-center py-3 border-b border-gray-50 last:border-0">
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                        {item.product_image
                          ? <img src={item.product_image} alt={item.product_name} className="w-full h-full object-cover" />
                          : <div className="w-full h-full flex items-center justify-center text-2xl">💎</div>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-800 line-clamp-1">{item.product_name}</p>
                        <p className="text-sm text-gray-500 mt-0.5">Qty: {item.quantity} × {formatPrice(item.price)}</p>
                      </div>
                      <p className="font-bold text-gray-800">{formatPrice(item.total)}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Shipping */}
              {shippingAddress?.name && (
                <div className="bg-white rounded-2xl shadow-sm p-6">
                  <h2 className="text-base font-bold text-gray-900 mb-3">Shipping Address</h2>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p className="font-medium text-gray-800">{shippingAddress.name}</p>
                    {shippingAddress.phone && <p>📞 {shippingAddress.phone}</p>}
                    <p>{shippingAddress.address}</p>
                    <p>{shippingAddress.city}, {shippingAddress.state} {shippingAddress.postal_code}</p>
                    <p>{shippingAddress.country || 'Pakistan'}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Summary */}
            <div className="space-y-4">
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h2 className="text-base font-bold text-gray-900 mb-4">Order Summary</h2>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span className={order.shipping_cost == 0 ? 'text-green-600 font-medium' : ''}>
                      {order.shipping_cost == 0 ? 'FREE' : formatPrice(order.shipping_cost)}
                    </span>
                  </div>
                  {order.discount > 0 && (
                    <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatPrice(order.discount)}</span></div>
                  )}
                  <div className="border-t pt-3 flex justify-between font-bold text-base">
                    <span>Total</span><span className="text-[#C9A84C]">{formatPrice(order.total)}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h2 className="text-base font-bold text-gray-900 mb-3">Payment</h2>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Method</span>
                    <span className="font-medium uppercase">{order.payment_method || 'COD'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Status</span>
                    <span className={`font-medium capitalize ${order.payment_status === 'paid' ? 'text-green-600' : 'text-yellow-600'}`}>
                      {order.payment_status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Invoice preview card */}
              <div className="bg-gradient-to-br from-[#1A1A1A] to-[#2A2A2A] rounded-2xl p-5 text-center">
                <p className="text-3xl mb-2">🧾</p>
                <p className="text-white font-semibold text-sm mb-1">Invoice Ready</p>
                <p className="text-gray-400 text-xs mb-4">Download or print your invoice</p>
                <button onClick={handleDownloadPDF}
                  className="w-full btn-gold py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2">
                  <ArrowDownTrayIcon className="w-4 h-4" /> Download PDF
                </button>
              </div>

              <Link href="/products" className="btn-gold w-full py-3 rounded-xl font-semibold text-sm text-center block">
                Continue Shopping
              </Link>
            </div>
          </div>

          {/* Full invoice preview (visible on page, hidden on screen via opacity trick) */}
          <div className="mt-8 bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-bold text-gray-900">Invoice Preview</h2>
              <button onClick={handleDownloadPDF}
                className="flex items-center gap-2 text-sm text-[#C9A84C] hover:underline font-medium">
                <ArrowDownTrayIcon className="w-4 h-4" /> Download
              </button>
            </div>
            <div className="overflow-x-auto">
              <Invoice order={order} items={order.items} address={shippingAddress} />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
