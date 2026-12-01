import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { FaShoppingCart } from 'react-icons/fa'
import { useSelector, useDispatch } from 'react-redux'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react'
import {
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
} from '../features/cart/cartSlice'

const Cartmanu = () => {
    const [isOpen, setIsOpen] = useState(false)
    const [isMounted, setIsMounted] = useState(false)
    const [isVisible, setIsVisible] = useState(false)

    const dispatch = useDispatch()
    const location = useLocation()
    const navigate = useNavigate()

    const cartItems = useSelector((state) => state.cart.cartItems)
    const totalCount = cartItems.reduce((acc, item) => acc + item.quantity, 0)
    const subtotal = cartItems.reduce((acc, item) => acc + Number(item.price) * item.quantity, 0)
    const shippingFee = 0
    const total = subtotal + shippingFee

    // Handle smooth open/close slide animation lifecycle
    useEffect(() => {
        let raf1 = null
        let raf2 = null
        let closeTimer = null

        if (isOpen) {
            setIsMounted(true)
            raf1 = requestAnimationFrame(() => {
                raf2 = requestAnimationFrame(() => {
                    setIsVisible(true)
                })
            })
        } else {
            setIsVisible(false)
            closeTimer = setTimeout(() => {
                setIsMounted(false)
            }, 300)
        }

        return () => {
            if (raf1) cancelAnimationFrame(raf1)
            if (raf2) cancelAnimationFrame(raf2)
            if (closeTimer) clearTimeout(closeTimer)
        }
    }, [isOpen])

    // Prevent background scrolling while drawer is open
    useEffect(() => {
        if (!isOpen) return

        const originalOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'

        return () => {
            document.body.style.overflow = originalOverflow
        }
    }, [isOpen])

    // Close drawer on Escape key press
    useEffect(() => {
        if (!isOpen) return

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setIsOpen(false)
            }
        }

        document.addEventListener('keydown', handleKeyDown)
        return () => document.removeEventListener('keydown', handleKeyDown)
    }, [isOpen])

    // Close drawer on route navigation
    useEffect(() => {
        setIsOpen(false)
    }, [location.pathname])

    const handleClose = () => {
        setIsOpen(false)
    }

    const handleCheckout = () => {
        setIsOpen(false)
        navigate('/cart')
    }

    const drawerContent = isMounted ? (
        <div
            className="fixed inset-0 z-[100] flex justify-end font-sans"
            role="dialog"
            aria-modal="true"
            aria-label="Shopping Cart"
        >
            {/* Semi-transparent dark overlay */}
            <div
                onClick={handleClose}
                className={`fixed inset-0 bg-black/50 backdrop-blur-[1px] transition-opacity duration-300 ease-out ${
                    isVisible ? 'opacity-100' : 'opacity-0'
                }`}
                aria-hidden="true"
            />

            {/* Right Slide-in Cart Drawer */}
            <aside
                className={`relative z-10 w-full sm:w-[400px] max-w-full h-full bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-out transform ${
                    isVisible ? 'translate-x-0' : 'translate-x-full'
                }`}
            >
                {/* Drawer Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 bg-white shrink-0">
                    <div className="flex items-center gap-2.5">
                        <ShoppingBag size={20} className="text-primary" />
                        <h2 className="text-base sm:text-lg font-bold text-primary">
                            Shopping Cart
                        </h2>
                        <span className="bg-primary text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                            {totalCount}
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        className="p-2 text-gry hover:text-primary hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                        aria-label="Close cart drawer"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Drawer Body */}
                {cartItems.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                        <div className="w-16 h-16 rounded-full bg-[#f5f5f7] flex items-center justify-center text-gry mb-4">
                            <ShoppingBag size={28} />
                        </div>
                        <h3 className="text-base font-bold text-primary mb-1.5">
                            Your cart is empty
                        </h3>
                        <p className="text-gry text-sm mb-6 max-w-xs">
                            Looks like you haven&apos;t added any products to your shopping cart yet.
                        </p>
                        <Link
                            to="/shop"
                            onClick={handleClose}
                            className="inline-flex items-center gap-2 bg-primary text-white text-xs font-bold uppercase tracking-wider py-3 px-6 rounded hover:bg-black transition-colors"
                        >
                            Continue Shopping <ArrowRight size={14} />
                        </Link>
                    </div>
                ) : (
                    <>
                        {/* Scrollable Cart Items List */}
                        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-3">
                            {cartItems.map((item) => {
                                const unitPrice = Number(item.price) || 0
                                const itemTotal = unitPrice * item.quantity

                                return (
                                    <div
                                        key={item.id}
                                        className="flex gap-3.5 p-3 bg-[#f8f9fa] border border-gray-100 rounded-xl transition-colors hover:border-gray-200"
                                    >
                                        {/* Product Image */}
                                        <div className="w-20 h-20 bg-white rounded-lg border border-gray-100 flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="w-full h-full object-contain"
                                            />
                                        </div>

                                        {/* Product Info & Controls */}
                                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="min-w-0">
                                                    <h4 className="text-sm font-bold text-primary line-clamp-1">
                                                        {item.name}
                                                    </h4>
                                                    <p className="text-xs text-gry mt-0.5">
                                                        Unit: <span className="font-semibold text-primary">${unitPrice.toFixed(2)}</span>
                                                    </p>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => dispatch(removeFromCart(item.id))}
                                                    className="text-gry hover:text-red-600 p-1 rounded hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                                                    aria-label={`Remove ${item.name}`}
                                                    title="Remove product"
                                                >
                                                    <Trash2 size={15} />
                                                </button>
                                            </div>

                                            <div className="flex items-center justify-between gap-2 mt-2.5">
                                                {/* Quantity Controls (+ / -) */}
                                                <div className="inline-flex items-center border border-gray-300 bg-white rounded select-none">
                                                    <button
                                                        type="button"
                                                        onClick={() => dispatch(decreaseQuantity(item.id))}
                                                        className="w-7 h-7 flex items-center justify-center text-gry hover:text-primary hover:bg-gray-100 transition-colors cursor-pointer"
                                                        aria-label="Decrease quantity"
                                                    >
                                                        <Minus size={12} />
                                                    </button>
                                                    <span className="w-8 text-center text-xs font-bold text-primary">
                                                        {item.quantity}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => dispatch(increaseQuantity(item.id))}
                                                        className="w-7 h-7 flex items-center justify-center text-gry hover:text-primary hover:bg-gray-100 transition-colors cursor-pointer"
                                                        aria-label="Increase quantity"
                                                    >
                                                        <Plus size={12} />
                                                    </button>
                                                </div>

                                                {/* Item Total */}
                                                <span className="text-sm font-bold text-primary">
                                                    ${itemTotal.toFixed(2)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>

                        {/* Drawer Footer: Subtotal, Total & Checkout */}
                        <div className="shrink-0 border-t border-gray-200 bg-[#fafafa] px-5 py-4 space-y-4">
                            <div className="space-y-1.5 text-sm">
                                <div className="flex items-center justify-between text-gry">
                                    <span>Subtotal ({totalCount} {totalCount === 1 ? 'item' : 'items'})</span>
                                    <span className="font-semibold text-primary">
                                        ${subtotal.toFixed(2)}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between text-gry text-xs">
                                    <span>Shipping</span>
                                    <span className="font-semibold text-emerald-600">Free</span>
                                </div>
                                <div className="flex items-center justify-between pt-2 border-t border-gray-200 text-base font-bold text-primary">
                                    <span>Total</span>
                                    <span>${total.toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="space-y-2.5">
                                <button
                                    type="button"
                                    onClick={handleCheckout}
                                    className="w-full py-3.5 px-4 bg-primary text-white font-bold text-xs uppercase tracking-wider rounded hover:bg-black transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                                >
                                    Checkout (${total.toFixed(2)}) <ArrowRight size={14} />
                                </button>

                                <div className="flex items-center justify-between gap-2">
                                    <Link
                                        to="/cart"
                                        onClick={handleClose}
                                        className="flex-1 text-center py-2.5 px-3 bg-white border border-gray-300 text-primary font-bold text-xs uppercase tracking-wider rounded hover:border-primary hover:bg-gray-50 transition-colors"
                                    >
                                        View Cart
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => dispatch(clearCart())}
                                        className="py-2.5 px-3 bg-white border border-gray-300 text-red-600 font-bold text-xs uppercase tracking-wider rounded hover:bg-red-50 hover:border-red-300 transition-colors cursor-pointer"
                                    >
                                        Clear
                                    </button>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </aside>
        </div>
    ) : null

    return (
        <div className="relative">
            {/* Cart Icon Trigger */}
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="relative flex items-center cursor-pointer p-1"
                aria-label="Open shopping cart"
                aria-expanded={isOpen}
            >
                <FaShoppingCart className="text-xl text-primary hover:text-black transition-colors" />
                {totalCount > 0 && (
                    <span className="absolute -top-2.5 -right-3 bg-primary text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center leading-none">
                        {totalCount}
                    </span>
                )}
            </button>

            {/* Portal Drawer into document.body */}
            {typeof document !== 'undefined' && drawerContent
                ? createPortal(drawerContent, document.body)
                : null}
        </div>
    )
}

export default Cartmanu
