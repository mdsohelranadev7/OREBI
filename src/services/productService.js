import axios from 'axios'

const API_BASE = 'https://dummyjson.com/products'

let cachedProducts = null
let pendingFetch = null

/**
 * Fetch and cache the full product catalog from DummyJSON API.
 * Deduplicates concurrent calls across components.
 */
export async function fetchAllProducts() {
    if (cachedProducts && cachedProducts.length > 0) {
        return cachedProducts
    }

    if (pendingFetch) {
        return pendingFetch
    }

    pendingFetch = axios
        .get(`${API_BASE}?limit=0`)
        .then((res) => {
            const products = res?.data?.products || []
            if (products.length > 0) {
                cachedProducts = products
            }
            return products
        })
        .finally(() => {
            pendingFetch = null
        })

    return pendingFetch
}

/**
 * Fetch a single product by ID from cache or DummyJSON API.
 * Supports numeric IDs as well as prefixed IDs like "na-12".
 */
export async function fetchProductById(rawId) {
    const cleanId = String(rawId || '').replace(/^na-/, '')
    if (!cleanId) return null

    if (cachedProducts) {
        const found = cachedProducts.find((item) => String(item.id) === cleanId)
        if (found) return found
    }

    const res = await axios.get(`${API_BASE}/${cleanId}`)
    return res?.data || null
}

/**
 * Generate normalized variants of a search token (handles singular/plural suffixes).
 */
function getTokenVariants(word) {
    const variants = new Set([word])
    if (
        word.endsWith('ches') ||
        word.endsWith('shes') ||
        word.endsWith('xes') ||
        word.endsWith('sses') ||
        word.endsWith('zes')
    ) {
        variants.add(word.slice(0, -2))
    } else if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) {
        variants.add(word.slice(0, -1))
    }
    return Array.from(variants)
}

/**
 * Case-insensitive product search across product name, category, brand, tags/keywords, and description.
 * Ranks title and category matches above description-only matches.
 */
export function filterProductsByQuery(products, rawQuery) {
    const query = (rawQuery || '').trim().toLowerCase()
    if (!query || !Array.isArray(products)) return []

    const tokens = query.split(/\s+/).filter(Boolean)
    if (tokens.length === 0) return []

    const scored = []

    for (const product of products) {
        const title = (product.title || '').toLowerCase()
        const category = (product.category || '').toLowerCase()
        const categoryWords = category.replace(/-/g, ' ')
        const brand = (product.brand || '').toLowerCase()
        const tags = Array.isArray(product.tags) ? product.tags.join(' ').toLowerCase() : ''
        const description = (product.description || '').toLowerCase()
        const sku = (product.sku || '').toLowerCase()

        const combinedPrimary = `${title} ${category} ${categoryWords} ${brand} ${tags} ${sku}`
        const combinedAll = `${combinedPrimary} ${description}`

        let allTokensMatch = true
        let score = 0

        for (const token of tokens) {
            const variants = getTokenVariants(token)
            let tokenMatched = false

            for (const v of variants) {
                if (title === v || title.startsWith(v)) {
                    score += 100
                    tokenMatched = true
                    break
                }
                if (title.includes(v)) {
                    score += 60
                    tokenMatched = true
                    break
                }
                if (category.includes(v) || categoryWords.includes(v)) {
                    score += 45
                    tokenMatched = true
                    break
                }
                if (brand.includes(v) || tags.includes(v) || sku.includes(v)) {
                    score += 35
                    tokenMatched = true
                    break
                }
                if (description.includes(v)) {
                    score += 15
                    tokenMatched = true
                    break
                }
            }

            if (!tokenMatched && !variants.some((v) => combinedAll.includes(v))) {
                allTokensMatch = false
                break
            }
        }

        if (allTokensMatch) {
            // Boost exact phrase matches in title or category
            if (title.includes(query)) score += 50
            if (categoryWords.includes(query)) score += 30
            scored.push({ product, score })
        }
    }

    scored.sort((a, b) => b.score - a.score || a.product.title.localeCompare(b.product.title))
    return scored.map((entry) => entry.product)
}
