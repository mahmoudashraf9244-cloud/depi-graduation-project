import { Link } from 'react-router-dom'
import { useEffect, useMemo, useRef, useState } from 'react'
import { usePreferences } from '../contexts/PreferencesContext'
import type { Product } from '../types/product'
import {
  archiveAdminProduct,
  createAdminProduct,
  fetchAdminProducts,
  restoreAdminProduct,
  updateAdminProduct,
} from '../services/adminApi'
import './AdminProducts.css'

const empty = {
  id: '',
  name: '',
  sku: '',
  description: '',
  category: '',
  imageUrl: '',
  price: 0,
  discountPrice: '' as number | '',
  stock: 0,
  isActive: true,
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [form, setForm] = useState(empty)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [idTouched, setIdTouched] = useState(false)
  const [message, setMessage] = useState('')
  const [query, setQuery] = useState('')
  const formRef = useRef<HTMLFormElement>(null)
  const { language } = usePreferences()
  const ar = language === 'ar'
  const t = {
    administration: ar ? 'الإدارة' : 'Administration',
    title: ar ? 'إدارة المنتجات' : 'Product management',
    intro: ar
      ? 'أنشئ منتجات الكتالوج وعدّلها وأرشفها.'
      : 'Create, update, and archive catalog products.',
    loadError: ar ? 'تعذر تحميل المنتجات' : 'Unable to load products',
    edit: ar ? 'تعديل المنتج' : 'Edit product',
    create: ar ? 'إنشاء منتج' : 'Create product',
    skuHelp: ar
      ? 'رمز SKU هو كود المخزون الداخلي للمنتج.'
      : 'SKU is the product’s internal stock code.',
    save: ar ? 'حفظ التعديلات' : 'Save changes',
    createButton: ar ? 'إنشاء المنتج' : 'Create product',
    cancel: ar ? 'إلغاء التعديل' : 'Cancel edit',
    search: ar ? 'البحث عن المنتجات' : 'Search products',
    searchPlaceholder: ar ? 'ابحث بالاسم أو SKU' : 'Search by name or SKU',
    active: ar ? 'نشط' : 'Active',
    archived: ar ? 'مؤرشف' : 'Archived',
    inStock: ar ? 'متاح في المخزون' : 'in stock',
    editButton: ar ? 'تعديل' : 'Edit',
    view: ar ? 'عرض' : 'View',
    archive: ar ? 'أرشفة' : 'Archive',
    restore: ar ? 'استرجاع' : 'Restore',
  }

  useEffect(() => {
    fetchAdminProducts()
      .then(setProducts)
      .catch(() =>
        setMessage(language === 'ar' ? 'تعذر تحميل المنتجات' : 'Unable to load products'),
      )
  }, [language])

  const visibleProducts = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return products
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(term) || product.sku.toLowerCase().includes(term),
    )
  }, [products, query])

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    try {
      const input = {
        ...form,
        discountPrice: form.discountPrice === '' ? null : form.discountPrice,
      }
      if (editingId) {
        const product = await updateAdminProduct(editingId, input)
        setProducts((current) => current.map((item) => (item.id === editingId ? product : item)))
        setMessage(ar ? 'تم تحديث المنتج بنجاح' : 'Product updated successfully')
      } else {
        const product = await createAdminProduct(input)
        setProducts((current) => [...current, product])
        setMessage(ar ? 'تم إنشاء المنتج بنجاح' : 'Product created successfully')
      }
      setForm(empty)
      setEditingId(null)
      setIdTouched(false)
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : ar ? 'تعذر حفظ المنتج' : 'Unable to save product',
      )
    }
  }

  function edit(product: Product) {
    setEditingId(product.id)
    setIdTouched(true)
    setForm({
      id: product.id,
      name: product.name,
      sku: product.sku,
      description: product.description,
      category: product.category,
      imageUrl: product.imageUrl,
      price: product.price,
      discountPrice: product.discountPrice ?? '',
      stock: product.stock,
      isActive: product.isActive,
    })
    requestAnimationFrame(() =>
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
    )
  }

  // the backend requires a unique product id on creation (not auto-generated) — slugify it from the
  // name as the admin types, but stop once they've edited the id field by hand
  function updateField(field: keyof typeof form, value: string | number) {
    if (field === 'id') {
      setIdTouched(true)
      setForm((current) => ({ ...current, id: String(value) }))
      return
    }
    setForm((current) => {
      const next = { ...current, [field]: value }
      if (field === 'name' && !idTouched && !editingId) {
        next.id = String(value)
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '')
      }
      return next
    })
  }

  async function archive(id: string) {
    try {
      await archiveAdminProduct(id)
      setProducts((current) =>
        current.map((product) => (product.id === id ? { ...product, isActive: false } : product)),
      )
      setMessage(ar ? 'تمت أرشفة المنتج' : 'Product archived')
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : ar
            ? 'تعذرت أرشفة المنتج'
            : 'Unable to archive product',
      )
    }
  }

  async function restore(id: string) {
    try {
      const product = await restoreAdminProduct(id)
      setProducts((current) => current.map((item) => (item.id === id ? product : item)))
      setMessage(ar ? 'تم استرجاع المنتج' : 'Product restored')
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : ar
            ? 'تعذر استرجاع المنتج'
            : 'Unable to restore product',
      )
    }
  }

  return (
    <main className="admin-page">
      <p className="eyebrow">{t.administration}</p>
      <h1>{t.title}</h1>
      <p>{t.intro}</p>
      {message && (
        <p role="status" className="admin-alert">
          {message}
        </p>
      )}

      <form ref={formRef} className="admin-product-form" onSubmit={submit}>
        <div className="admin-form-heading">
          <div>
            <h2>{editingId ? t.edit : t.create}</h2>
            <p>{t.skuHelp}</p>
          </div>
        </div>
        <div className="admin-form-grid">
          {(['name', 'id', 'sku', 'category', 'imageUrl'] as const).map((field) => (
            <label key={field}>
              {field === 'sku'
                ? ar
                  ? 'SKU (كود داخلي)'
                  : 'SKU (internal code)'
                : field === 'imageUrl'
                  ? ar
                    ? 'رابط الصورة'
                    : 'Image URL'
                  : field === 'id'
                    ? ar
                      ? 'معرّف المنتج (يُملأ تلقائيًا ويمكن تعديله)'
                      : 'Product ID (auto-filled from name, editable)'
                    : field === 'name'
                      ? ar
                        ? 'اسم المنتج'
                        : 'Product name'
                      : ar
                        ? 'الفئة'
                        : 'Category'}
              <input
                required
                disabled={editingId !== null && field === 'id'}
                value={form[field]}
                onChange={(event) => updateField(field, event.target.value)}
              />
            </label>
          ))}
          <label>
            {ar ? 'السعر' : 'Price'}
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={form.price}
              onChange={(event) => updateField('price', Number(event.target.value))}
            />
          </label>
          <label>
            {ar ? 'سعر العرض (اختياري)' : 'Sale price (optional)'}
            <input
              type="number"
              min="0"
              max={form.price}
              step="0.01"
              value={form.discountPrice}
              onChange={(event) =>
                updateField(
                  'discountPrice',
                  event.target.value === '' ? '' : Number(event.target.value),
                )
              }
            />
          </label>
          <label>
            {ar ? 'المخزون' : 'Stock'}
            <input
              type="number"
              min="0"
              required
              value={form.stock}
              onChange={(event) => updateField('stock', Number(event.target.value))}
            />
          </label>
          <label className="admin-form-full">
            {ar ? 'الوصف' : 'Description'}
            <textarea
              aria-label={ar ? 'الوصف' : 'Description'}
              required
              value={form.description}
              onChange={(event) => updateField('description', event.target.value)}
            />
          </label>
        </div>
        <div className="admin-form-actions">
          <button className="button button--primary" type="submit">
            {editingId ? t.save : t.createButton}
          </button>
          {editingId && (
            <button
              className="button"
              type="button"
              onClick={() => {
                setEditingId(null)
                setForm(empty)
              }}
            >
              {t.cancel}
            </button>
          )}
        </div>
      </form>

      <label className="admin-products-search">
        {t.search}
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t.searchPlaceholder}
        />
      </label>

      <section className="admin-product-grid" aria-label="Admin products">
        {visibleProducts.map((product) => (
          <article className="admin-product-card" key={product.id}>
            <img
              className="product-card__image"
              src={product.imageUrl}
              alt={product.name}
              onError={(event) => {
                event.currentTarget.src = '/product-placeholder.svg'
              }}
            />
            <div className="admin-product-card__body">
              <p className="product-card__category">{product.category}</p>
              <h2>{product.name}</h2>
              <p className="admin-product-card__meta">
                <span>
                  {product.stock} {t.inStock}
                </span>
                <span title="Stock Keeping Unit">SKU: {product.sku}</span>
                <span
                  className={
                    product.isActive ? 'product-status product-status--active' : 'product-status'
                  }
                >
                  {product.isActive ? t.active : t.archived}
                </span>
              </p>
              <div className="admin-card-actions">
                <button className="button" type="button" onClick={() => edit(product)}>
                  {t.editButton}
                </button>
                <Link className="button" to={`/products/${product.id}`}>
                  {t.view}
                </Link>
                {product.isActive ? (
                  <button className="button" type="button" onClick={() => archive(product.id)}>
                    {t.archive}
                  </button>
                ) : (
                  <button
                    className="button button--primary"
                    type="button"
                    onClick={() => restore(product.id)}
                  >
                    {t.restore}
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  )
}
