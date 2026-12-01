import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import Container from '../components/Container'
import { fetchProductById } from '../services/productService'
import { addToCart } from '../features/cart/cartSlice'
import {
    Star,
    ShoppingCart,
    Check,
    Truck,
    ShieldCheck,
    RotateCcw,
    ChevronRight,
    Loader2,
    Minus,
    Plus
} from 'lucide-react'

const ProductDetails = () => {
    const { id } = useParams()
    const dispatch = useDispatch()

    const [product, setProduct] = useState(null)
    const [selectedImage, setSelectedImage] = useState('')
    const [quantity, setQuantity] = useState(1)
    const [added, setAdded] = useState(false)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(false)

    useEffect(() => {
        let isMounted = true
        window.scrollTo({ top: 0, behavior: 'smooth' })
        setLoading(true)
        setError(false)
        setQuantity(1)
        setAdded(false)

        async function loadProduct() {
            try {
                const data = await fetchProductById(id)
                if (!isMounted) return
                if (data && data.id) {
                    setProduct(data)
                    setSelectedImage(
                        (Array.isArray(data.images) && data.images[0]) || data.thumbnail || ''
                    )
                } else {
                    setError(true)
                }
            } catch (err) {
                console.error('Error loading product details:', err)
                if (isMounted) setError(true)
            } finally {
                if (isMounted) setLoading(false)
            }
        }

        loadProduct()
        return () => {
            isMounted = false
        }
    }, [id])

    const handleAddToCart = () => {
        if (!product) return
        for (let i = 0; i < quantity; i++) {
            dispatch(
                addToCart({
                    id: product.id,
                    name: product.title,
                    price: product.price,
                    image: product.thumbnail || selectedImage,
                    badge: product.discountPercentage
                        ? `${Math.round(product.discountPercentage)}% OFF`
                        : ''
                })
            )
        }
        setAdded(true)
        setTimeout(() => setAdded(false), 1800)
    }

    if (loading) {
        return (
            <div className="py-24 md:py-32">
                <Container className="flex flex-col items-center justify-center text-center">
                    <Loader2 size={36} className="animate-spin text-primary mb-4" />
                    <p className="text-sm font-medium text-gry">Loading product details...</p>
                </Container>
            </div>
        )
    }

    if (error || !product) {
        return (
            <div className="py-20 md:py-32">
                <Container className="text-center max-w-lg">
                    <h1 className="text-2xl md:text-3xl font-bold text-primary mb-3">
                        Product Not Found
                    </h1>
                    <p className="text-gry text-sm md:text-base mb-8">
                        Sorry, we couldn&apos;t find the product you&apos;re looking for. It may have been moved or removed.
                    </p>
                    <Link
                        to="/shop"
                        className="inline-block bg-primary text-white text-sm font-bold px-8 py-3.5 hover:bg-black transition-colors rounded"
                    >
                        Back to Shop
                    </Link>
                </Container>
            </div>
        )
    }

    const galleryImages =
        Array.isArray(product.images) && product.images.length > 0
            ? product.images
            : [product.thumbnail].filter(Boolean)

    const originalPrice =
        product.discountPercentage > 0
            ? product.price * (1 + product.discountPercentage / 100)
            : null

    return (
        <section className="py-10 md:py-16 font-sans">
            <Container>
                {/* Breadcrumb */}
                <nav
                    aria-label="Breadcrumb"
                    className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-gry mb-8"
                >
                    <Link to="/" className="hover:text-primary transition-colors">
                        Home
                    </Link>
                    <ChevronRight size={14} />
                    <Link to="/shop" className="hover:text-primary transition-colors">
                        Shop
                    </Link>
                    {product.category && (
                        <>
                            <ChevronRight size={14} />
                            <Link
                                to={`/shop?search=${encodeURIComponent(product.category.replace(/-/g, ' '))}`}
                                className="hover:text-primary transition-colors capitalize"
                            >
                                {product.category.replace(/-/g, ' ')}
                            </Link>
                        </>
                    )}
                    <ChevronRight size={14} />
                    <span className="text-primary font-semibold truncate max-w-[200px] sm:max-w-xs">
                        {product.title}
                    </span>
                </nav>

                {/* Main Product Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-start">
                    {/* Left: Image Gallery */}
                    <div className="w-full">
                        <div className="relative w-full aspect-square bg-[#f8f9fa] border border-gray-200 rounded-xl flex items-center justify-center p-6 sm:p-10 overflow-hidden">
                            <img
                                src={selectedImage || product.thumbnail}
                                alt={product.title}
                                className="w-full h-full object-contain transition-transform duration-300"
                            />
                            {product.discountPercentage > 0 && (
                                <span className="absolute top-4 left-4 bg-primary text-white text-xs font-bold px-3 py-1 rounded">
                                    {Math.round(product.discountPercentage)}% OFF
                                </span>
                            )}
                        </div>

                        {galleryImages.length > 1 && (
                            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 mt-4">
                                {galleryImages.map((imgUrl, index) => (
                                    <button
                                        key={index}
                                        type="button"
                                        onClick={() => setSelectedImage(imgUrl)}
                                        className={`aspect-square rounded-lg border bg-[#f8f9fa] p-2 flex items-center justify-center overflow-hidden cursor-pointer transition-all ${
                                            selectedImage === imgUrl
                                                ? 'border-primary ring-2 ring-primary/20'
                                                : 'border-gray-200 hover:border-gray-400'
                                        }`}
                                    >
                                        <img
                                            src={imgUrl}
                                            alt={`${product.title} view ${index + 1}`}
                                            className="w-full h-full object-contain"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Right: Product Info & Actions */}
                    <div className="flex flex-col">
                        <div className="flex flex-wrap items-center gap-2 mb-3">
                            {product.category && (
                                <span className="text-xs font-bold uppercase tracking-wider bg-gray-100 text-primary px-3 py-1 rounded">
                                    {product.category.replace(/-/g, ' ')}
                                </span>
                            )}
                            {product.brand && (
                                <span className="text-xs font-semibold text-gry border border-gray-200 px-3 py-1 rounded">
                                    Brand: <strong className="text-primary">{product.brand}</strong>
                                </span>
                            )}
                        </div>

                        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary leading-tight mb-3">
                            {product.title}
                        </h1>

                        {/* Rating & Stock */}
                        <div className="flex flex-wrap items-center gap-4 mb-5 text-sm">
                            <div className="flex items-center gap-1.5">
                                <div className="flex items-center text-amber-500">
                                    {[...Array(5)].map((_, i) => (
                                        <Star
                                            key={i}
                                            size={15}
                                            fill={
                                                i < Math.round(product.rating || 4.5)
                                                    ? 'currentColor'
                                                    : 'none'
                                            }
                                        />
                                    ))}
                                </div>
                                <span className="font-bold text-primary">
                                    {Number(product.rating || 4.5).toFixed(1)}
                                </span>
                                {Array.isArray(product.reviews) && (
                                    <span className="text-gry text-xs">
                                        ({product.reviews.length} reviews)
                                    </span>
                                )}
                            </div>

                            <span className="text-gray-300">|</span>

                            <span
                                className={`text-xs font-bold px-2.5 py-1 rounded ${
                                    product.stock > 0
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'bg-red-50 text-red-600'
                                }`}
                            >
                                {product.availabilityStatus ||
                                    (product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock')}
                            </span>
                        </div>

                        {/* Price */}
                        <div className="flex items-baseline gap-3 pb-6 mb-6 border-b border-gray-200">
                            <span className="text-3xl font-bold text-primary">
                                ${Number(product.price).toFixed(2)}
                            </span>
                            {originalPrice && (
                                <span className="text-lg text-gray-400 line-through">
                                    ${originalPrice.toFixed(2)}
                                </span>
                            )}
                        </div>

                        {/* Description */}
                        <p className="text-sm sm:text-base text-gry leading-relaxed mb-8">
                            {product.description}
                        </p>

                        {/* Quantity & Add to Cart */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pb-8 mb-8 border-b border-gray-200">
                            <div className="flex items-center justify-between border border-gray-300 rounded px-3 py-2.5 w-full sm:w-36 bg-white">
                                <button
                                    type="button"
                                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                    className="text-primary hover:text-black p-1 cursor-pointer"
                                    aria-label="Decrease quantity"
                                >
                                    <Minus size={16} />
                                </button>
                                <span className="font-bold text-sm text-primary">{quantity}</span>
                                <button
                                    type="button"
                                    onClick={() => setQuantity((q) => q + 1)}
                                    className="text-primary hover:text-black p-1 cursor-pointer"
                                    aria-label="Increase quantity"
                                >
                                    <Plus size={16} />
                                </button>
                            </div>

                            <button
                                type="button"
                                onClick={handleAddToCart}
                                className={`flex-1 py-3.5 px-8 rounded font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                                    added
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-primary text-white hover:bg-black'
                                }`}
                            >
                                {added ? (
                                    <>
                                        <Check size={18} /> Added to Cart!
                                    </>
                                ) : (
                                    <>
                                        <ShoppingCart size={18} /> Add to Cart
                                    </>
                                )}
                            </button>
                        </div>

                        {/* Specifications & Policies */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-gry mb-6">
                            <div className="flex items-center gap-2.5 bg-[#fafafa] border border-gray-100 p-3 rounded-lg">
                                <Truck size={18} className="text-primary shrink-0" />
                                <span>{product.shippingInformation || 'Fast Worldwide Shipping'}</span>
                            </div>
                            <div className="flex items-center gap-2.5 bg-[#fafafa] border border-gray-100 p-3 rounded-lg">
                                <ShieldCheck size={18} className="text-primary shrink-0" />
                                <span>{product.warrantyInformation || '1 Year Warranty'}</span>
                            </div>
                            <div className="flex items-center gap-2.5 bg-[#fafafa] border border-gray-100 p-3 rounded-lg">
                                <RotateCcw size={18} className="text-primary shrink-0" />
                                <span>{product.returnPolicy || '30-Day Easy Returns'}</span>
                            </div>
                        </div>

                        {/* Tags / Keywords */}
                        {Array.isArray(product.tags) && product.tags.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-bold text-primary">Keywords:</span>
                                {product.tags.map((tag) => (
                                    <Link
                                        key={tag}
                                        to={`/shop?search=${encodeURIComponent(tag)}`}
                                        className="px-2.5 py-1 bg-gray-100 hover:bg-primary hover:text-white text-gry rounded transition-colors capitalize"
                                    >
                                        {tag}
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Reviews Section */}
                {Array.isArray(product.reviews) && product.reviews.length > 0 && (
                    <div className="mt-14 pt-10 border-t border-gray-200">
                        <h2 className="text-xl sm:text-2xl font-bold text-primary mb-6">
                            Customer Reviews ({product.reviews.length})
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            {product.reviews.map((rev, idx) => (
                                <div
                                    key={idx}
                                    className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col justify-between"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2 mb-2">
                                            <span className="font-bold text-sm text-primary">
                                                {rev.reviewerName}
                                            </span>
                                            <span className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                                                <Star size={13} fill="currentColor" /> {rev.rating}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gry leading-relaxed">
                                            {rev.comment}
                                        </p>
                                    </div>
                                    {rev.date && (
                                        <span className="text-[11px] text-gray-400 mt-4 block">
                                            {new Date(rev.date).toLocaleDateString()}
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </Container>
        </section>
    )
}

export default ProductDetails
