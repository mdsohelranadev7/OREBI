import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Search, X, Loader2, ArrowRight } from 'lucide-react'
import { fetchAllProducts, filterProductsByQuery } from '../services/productService'

const ProductSearch = ({ compact = false, className = '' }) => {
    const [query, setQuery] = useState('')
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(false)
    const [isOpen, setIsOpen] = useState(false)

    const containerRef = useRef(null)
    const inputRef = useRef(null)
    const navigate = useNavigate()
    const location = useLocation()

    // Preload real product catalog once (deduplicated via productService)
    const loadCatalog = async () => {
        if (products.length > 0 || loading) return
        setLoading(true)
        setError(false)
        try {
            const list = await fetchAllProducts()
            setProducts(list)
        } catch (err) {
            console.error('Failed to load product catalog for search:', err)
            setError(true)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadCatalog()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setIsOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    // Close dropdown on route change
    useEffect(() => {
        setIsOpen(false)
    }, [location.pathname, location.search])

    const trimmedQuery = query.trim()

    const matchingProducts = useMemo(() => {
        if (!trimmedQuery) return []
        return filterProductsByQuery(products, trimmedQuery)
    }, [products, trimmedQuery])

    const handleInputChange = (e) => {
        const nextValue = e.target.value
        setQuery(nextValue)
        if (nextValue.trim().length > 0) {
            setIsOpen(true)
            if (products.length === 0) {
                loadCatalog()
            }
        } else {
            setIsOpen(false)
        }
    }

    const handleClear = () => {
        setQuery('')
        setIsOpen(false)
        inputRef.current?.focus()
    }

    const handleSelectProduct = (productId) => {
        setIsOpen(false)
        navigate(`/product/${productId}`)
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        if (!trimmedQuery) return
        setIsOpen(false)
        navigate(`/shop?search=${encodeURIComponent(trimmedQuery)}`)
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
            setIsOpen(false)
            inputRef.current?.blur()
        }
    }

    return (
        <div ref={containerRef} className={`relative w-full ${className}`}>
            <form onSubmit={handleSubmit} className="relative w-full" role="search">
                <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={handleInputChange}
                    onFocus={() => {
                        if (trimmedQuery.length > 0) setIsOpen(true)
                        if (products.length === 0) loadCatalog()
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder="Search Products..."
                    aria-label="Search products"
                    autoComplete="off"
                    className={`w-full border border-gray-300 rounded outline-none focus:border-primary focus:shadow-xs transition-all bg-white text-primary placeholder:text-gry ${
                        compact
                            ? 'px-3.5 py-2 text-xs pr-14'
                            : 'px-4 py-2.5 text-xs lg:text-sm pr-16'
                    }`}
                />

                {/* Clear (X) Button */}
                {query.length > 0 && (
                    <button
                        type="button"
                        onClick={handleClear}
                        aria-label="Clear search"
                        className={`absolute top-1/2 -translate-y-1/2 text-gry hover:text-primary hover:bg-gray-100 rounded-full p-1 transition-colors cursor-pointer ${
                            compact ? 'right-8' : 'right-9'
                        }`}
                    >
                        <X size={compact ? 14 : 16} />
                    </button>
                )}

                {/* Search Submit Button / Icon */}
                <button
                    type="submit"
                    aria-label="Submit search"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-gry hover:text-primary p-1 transition-colors cursor-pointer"
                >
                    <Search size={compact ? 16 : 18} />
                </button>
            </form>

            {/* Live Search Results Dropdown */}
            {isOpen && trimmedQuery.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-gray-200 rounded-lg shadow-2xl z-50 overflow-hidden font-sans">
                    {loading ? (
                        <div className="flex items-center justify-center gap-2 py-8 px-4 text-sm text-gry">
                            <Loader2 size={18} className="animate-spin text-primary" />
                            <span>Searching products...</span>
                        </div>
                    ) : error && products.length === 0 ? (
                        <div className="py-6 px-4 text-center">
                            <p className="text-sm font-medium text-primary mb-1">
                                Unable to load products right now.
                            </p>
                            <button
                                type="button"
                                onClick={loadCatalog}
                                className="text-xs font-bold underline text-primary hover:text-black cursor-pointer"
                            >
                                Retry
                            </button>
                        </div>
                    ) : matchingProducts.length === 0 ? (
                        <div className="py-8 px-4 text-center">
                            <p className="text-sm font-semibold text-primary">No products found.</p>
                            <p className="text-xs text-gry mt-1">
                                Try searching for &ldquo;Watch&rdquo;, &ldquo;Shoes&rdquo;, &ldquo;Laptop&rdquo;, or another keyword.
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Results Count Header */}
                            <div className="px-4 py-2 bg-[#fafafa] border-b border-gray-100 flex items-center justify-between text-[11px] sm:text-xs text-gry">
                                <span>
                                    Found <strong className="text-primary">{matchingProducts.length}</strong>{' '}
                                    {matchingProducts.length === 1 ? 'product' : 'products'}
                                </span>
                                <Link
                                    to={`/shop?search=${encodeURIComponent(trimmedQuery)}`}
                                    onClick={() => setIsOpen(false)}
                                    className="font-bold text-primary hover:underline flex items-center gap-1"
                                >
                                    View all <ArrowRight size={12} />
                                </Link>
                            </div>

                            {/* Scrollable Matching Products List */}
                            <ul className="max-h-[60vh] sm:max-h-96 overflow-y-auto divide-y divide-gray-100">
                                {matchingProducts.map((product) => (
                                    <li key={product.id}>
                                        <button
                                            type="button"
                                            onClick={() => handleSelectProduct(product.id)}
                                            className="w-full text-left px-3.5 sm:px-4 py-3 flex items-center gap-3 hover:bg-[#f8f8f8] transition-colors cursor-pointer group"
                                        >
                                            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded bg-[#f5f5f5] border border-gray-100 flex items-center justify-center p-1 shrink-0 overflow-hidden">
                                                <img
                                                    src={product.thumbnail}
                                                    alt={product.title}
                                                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                                                    loading="lazy"
                                                />
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-xs sm:text-sm font-bold text-primary truncate group-hover:text-black">
                                                    {product.title}
                                                </h4>
                                                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 text-[11px] text-gry">
                                                    <span className="capitalize">
                                                        {product.category?.replace(/-/g, ' ')}
                                                    </span>
                                                    {product.brand && (
                                                        <>
                                                            <span>•</span>
                                                            <span className="truncate">{product.brand}</span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="text-right shrink-0 pl-2">
                                                <span className="text-xs sm:text-sm font-bold text-primary block">
                                                    ${Number(product.price).toFixed(2)}
                                                </span>
                                                {product.discountPercentage > 0 && (
                                                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded inline-block mt-0.5">
                                                        -{Math.round(product.discountPercentage)}%
                                                    </span>
                                                )}
                                            </div>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </div>
            )}
        </div>
    )
}

export default ProductSearch
