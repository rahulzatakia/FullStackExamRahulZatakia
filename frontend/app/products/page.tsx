import Link from 'next/link';
import styles from '@/styles/Products.module.css';

function apiBaseUrl(): string {
  return (
    process.env.SERVER_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    'http://localhost:5000/api'
  );
}

async function fetchJson(pathAndQuery: string): Promise<any> {
  const base = apiBaseUrl().replace(/\/$/, '');
  const url = `${base}${pathAndQuery.startsWith('/') ? pathAndQuery : `/${pathAndQuery}`}`;
  const res = await fetch(url, { next: { revalidate: 30 } });
  if (!res.ok) {
    throw new Error(`API error: ${res.status}`);
  }
  return res.json();
}

type SearchParams = Record<string, string | string[] | undefined>;

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return (value[0] ?? '').toString();
  return (value ?? '').toString();
}

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const page = Math.max(1, parseInt(firstParam(searchParams.page) || '1', 10) || 1);
  const limit = 12;
  const search = firstParam(searchParams.search).trim();
  const category = firstParam(searchParams.category).trim();

  const qs = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (search) qs.set('search', search);
  if (category) qs.set('category', category);

  let listRes: { products?: any[]; total?: number; totalPages?: number };
  let catRes: { categories?: string[] };

  try {
    [listRes, catRes] = await Promise.all([
      fetchJson(`/products?${qs}`),
      fetchJson('/products/categories')
    ]);
  } catch {
    return (
      <div className={styles.container}>
        <h1>Products</h1>
        <p>Unable to load products. Is the API running?</p>
      </div>
    );
  }

  const products = listRes.products ?? [];
  const total = listRes.total ?? 0;
  const fallbackPages = Math.max(1, Math.ceil(total / limit));
  const totalPages = Math.max(1, listRes.totalPages ?? fallbackPages);

  const categories = catRes.categories ?? [];

  const buildHref = (overrides: { page?: number; search?: string; category?: string }) => {
    const p = new URLSearchParams();
    const pg = overrides.page ?? page;
    const s = overrides.search !== undefined ? overrides.search : search;
    const c = overrides.category !== undefined ? overrides.category : category;
    p.set('page', String(pg));
    if (s) p.set('search', s);
    if (c) p.set('category', c);
    return `/products?${p.toString()}`;
  };

  return (
    <div className={styles.container}>
      <h1>Products</h1>

      <form action="/products" method="get" className={styles.filters}>
        <input type="hidden" name="page" value="1" />
        <input
          type="search"
          name="search"
          placeholder="Search products..."
          defaultValue={search}
          aria-label="Search products"
        />
        <select name="category" defaultValue={category} aria-label="Filter by category">
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <button type="submit">Apply</button>
      </form>

      {products.length === 0 ? (
        <p>No products match your filters.</p>
      ) : (
        <>
          <div className={styles.grid}>
            {products.map((product: { _id: string; name: string; price: number; category: string; imageUrl: string }) => (
              <Link key={product._id} href={`/products/${product._id}`}>
                <div className={styles.card}>
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.name} />
                  ) : null}
                  <h3>{product.name}</h3>
                  <p className={styles.category}>{product.category}</p>
                  <p className={styles.price}>${Number(product.price).toFixed(2)}</p>
                </div>
              </Link>
            ))}
          </div>

          <div className={styles.pagination}>
            {page > 1 ? (
              <Link href={buildHref({ page: page - 1 })}>Previous</Link>
            ) : (
              <span className={styles.paginationDisabled}>Previous</span>
            )}
            <span>
              Page {page} of {totalPages}
            </span>
            {page < totalPages ? (
              <Link href={buildHref({ page: page + 1 })}>Next</Link>
            ) : (
              <span className={styles.paginationDisabled}>Next</span>
            )}
          </div>
        </>
      )}
    </div>
  );
}
