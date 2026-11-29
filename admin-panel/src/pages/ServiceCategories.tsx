import React, { useState, useEffect } from 'react'
import { Search, Plus, Edit, Trash2, CheckCircle, ChevronDown, ChevronUp, Grid } from 'lucide-react'
import { serviceCategoriesAPI } from '../services/api'
import toast from 'react-hot-toast'

interface Subcategory {
    id: string
    name: string
    name_am?: string
    description?: string
    description_am?: string
    icon?: string
    display_order: number
    is_active: boolean
}

interface Category {
    id: string
    name: string
    name_am?: string
    description?: string
    description_am?: string
    icon: string
    color: string
    display_order: number
    is_active: boolean
    subcategories: Subcategory[]
    created_at: string
    updated_at: string
}

interface CategoryFormData {
    name: string
    name_am: string
    description: string
    description_am: string
    icon: string
    color: string
    display_order: number
    is_active: boolean
}

interface SubcategoryFormData {
    name: string
    name_am: string
    description: string
    description_am: string
    category_id: string
    icon: string
    display_order: number
    is_active: boolean
}

const ICONS = ['shirt', 'car', 'home', 'business', 'construct', 'leaf', 'water', 'sparkles', 'flash', 'star', 'hand-left', 'layers', 'grid', 'bed', 'square', 'shield-checkmark', 'calendar', 'arrow-forward-circle', 'thunderstorm', 'car-sport']

const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#8B5CF6', '#EC4899', '#14B8A6', '#EF4444', '#6366F1', '#84CC16', '#F97316']

function ServiceCategories() {
    const [categories, setCategories] = useState<Category[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')
    const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set())

    // Category Modal
    const [showCategoryModal, setShowCategoryModal] = useState(false)
    const [editingCategory, setEditingCategory] = useState<Category | null>(null)
    const [categoryForm, setCategoryForm] = useState<CategoryFormData>({
        name: '',
        name_am: '',
        description: '',
        description_am: '',
        icon: 'sparkles',
        color: '#10B981',
        display_order: 0,
        is_active: true
    })

    // Subcategory Modal
    const [showSubcategoryModal, setShowSubcategoryModal] = useState(false)
    const [editingSubcategory, setEditingSubcategory] = useState<Subcategory | null>(null)
    const [subcategoryForm, setSubcategoryForm] = useState<SubcategoryFormData>({
        name: '',
        name_am: '',
        description: '',
        description_am: '',
        category_id: '',
        icon: '',
        display_order: 0,
        is_active: true
    })

    useEffect(() => {
        fetchCategories()
    }, [])

    const fetchCategories = async () => {
        try {
            setLoading(true)
            const data = await serviceCategoriesAPI.getAll()
            setCategories(data)
        } catch (error: any) {
            toast.error(error.message || 'Failed to fetch categories')
        } finally {
            setLoading(false)
        }
    }

    const toggleCategory = (categoryId: string) => {
        setExpandedCategories(prev => {
            const next = new Set(prev)
            if (next.has(categoryId)) {
                next.delete(categoryId)
            } else {
                next.add(categoryId)
            }
            return next
        })
    }

    const filteredCategories = categories.filter(cat =>
        cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cat.name_am?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cat.subcategories.some(sub =>
            sub.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            sub.name_am?.toLowerCase().includes(searchQuery.toLowerCase())
        )
    )

    // Category CRUD
    const openAddCategoryModal = () => {
        setEditingCategory(null)
        setCategoryForm({
            name: '',
            name_am: '',
            description: '',
            description_am: '',
            icon: 'sparkles',
            color: '#10B981',
            display_order: categories.length,
            is_active: true
        })
        setShowCategoryModal(true)
    }

    const openEditCategoryModal = (category: Category) => {
        setEditingCategory(category)
        setCategoryForm({
            name: category.name,
            name_am: category.name_am || '',
            description: category.description || '',
            description_am: category.description_am || '',
            icon: category.icon,
            color: category.color,
            display_order: category.display_order,
            is_active: category.is_active
        })
        setShowCategoryModal(true)
    }

    const handleCategorySubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            if (editingCategory) {
                await serviceCategoriesAPI.update(editingCategory.id, categoryForm)
                toast.success('Category updated successfully')
            } else {
                await serviceCategoriesAPI.create(categoryForm)
                toast.success('Category created successfully')
            }
            setShowCategoryModal(false)
            fetchCategories()
        } catch (error: any) {
            toast.error(error.message || 'Failed to save category')
        }
    }

    const handleDeleteCategory = async (categoryId: string) => {
        if (!confirm('Are you sure you want to delete this category? All subcategories will also be deleted.')) return
        try {
            await serviceCategoriesAPI.delete(categoryId)
            toast.success('Category deleted successfully')
            fetchCategories()
        } catch (error: any) {
            toast.error(error.message || 'Failed to delete category')
        }
    }

    // Subcategory CRUD
    const openAddSubcategoryModal = (categoryId: string) => {
        setEditingSubcategory(null)
        const category = categories.find(c => c.id === categoryId)
        setSubcategoryForm({
            name: '',
            name_am: '',
            description: '',
            description_am: '',
            category_id: categoryId,
            icon: '',
            display_order: category?.subcategories.length || 0,
            is_active: true
        })
        setShowSubcategoryModal(true)
    }

    const openEditSubcategoryModal = (subcategory: Subcategory, categoryId: string) => {
        setEditingSubcategory(subcategory)
        setSubcategoryForm({
            name: subcategory.name,
            name_am: subcategory.name_am || '',
            description: subcategory.description || '',
            description_am: subcategory.description_am || '',
            category_id: categoryId,
            icon: subcategory.icon || '',
            display_order: subcategory.display_order,
            is_active: subcategory.is_active
        })
        setShowSubcategoryModal(true)
    }

    const handleSubcategorySubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            if (editingSubcategory) {
                await serviceCategoriesAPI.updateSubcategory(editingSubcategory.id, subcategoryForm)
                toast.success('Subcategory updated successfully')
            } else {
                await serviceCategoriesAPI.createSubcategory(subcategoryForm)
                toast.success('Subcategory created successfully')
            }
            setShowSubcategoryModal(false)
            fetchCategories()
        } catch (error: any) {
            toast.error(error.message || 'Failed to save subcategory')
        }
    }

    const handleDeleteSubcategory = async (subcategoryId: string) => {
        if (!confirm('Are you sure you want to delete this subcategory?')) return
        try {
            await serviceCategoriesAPI.deleteSubcategory(subcategoryId)
            toast.success('Subcategory deleted successfully')
            fetchCategories()
        } catch (error: any) {
            toast.error(error.message || 'Failed to delete subcategory')
        }
    }

    return (
        <div className="p-6">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Service Categories</h1>
                    <p className="text-gray-600 mt-1">Manage service categories and subcategories for the app</p>
                </div>
                <button
                    onClick={openAddCategoryModal}
                    className="bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-emerald-700 transition-colors"
                >
                    <Plus size={20} />
                    Add Category
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-white rounded-lg p-4 shadow-sm border">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                            <Grid className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{categories.length}</p>
                            <p className="text-sm text-gray-500">Categories</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-lg p-4 shadow-sm border">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Grid className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">
                                {categories.reduce((sum, cat) => sum + cat.subcategories.length, 0)}
                            </p>
                            <p className="text-sm text-gray-500">Subcategories</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-lg p-4 shadow-sm border">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                            <CheckCircle className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">
                                {categories.filter(c => c.is_active).length}
                            </p>
                            <p className="text-sm text-gray-500">Active Categories</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Search */}
            <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search categories or subcategories..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    />
                </div>
            </div>

            {/* Categories List */}
            <div className="space-y-4">
                {loading ? (
                    <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
                        <p className="text-gray-500">Loading categories...</p>
                    </div>
                ) : filteredCategories.length === 0 ? (
                    <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
                        <p className="text-gray-500">No categories found</p>
                    </div>
                ) : (
                    filteredCategories.map(category => (
                        <div key={category.id} className="bg-white rounded-lg shadow-sm border overflow-hidden">
                            {/* Category Header */}
                            <div
                                className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50"
                                onClick={() => toggleCategory(category.id)}
                            >
                                <div className="flex items-center gap-4">
                                    <div
                                        className="w-12 h-12 rounded-lg flex items-center justify-center text-white text-xl"
                                        style={{ backgroundColor: category.color }}
                                    >
                                        {category.icon === 'shirt' ? '👕' :
                                            category.icon === 'car' ? '🚗' :
                                                category.icon === 'home' ? '🏠' :
                                                    category.icon === 'business' ? '🏢' :
                                                        category.icon === 'construct' ? '🔧' :
                                                            category.icon === 'leaf' ? '🌿' : '✨'}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-semibold text-gray-900">{category.name}</h3>
                                            {category.name_am && (
                                                <span className="text-sm text-gray-500">({category.name_am})</span>
                                            )}
                                            {!category.is_active && (
                                                <span className="px-2 py-0.5 text-xs bg-red-100 text-red-700 rounded-full">Inactive</span>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-500">
                                            {category.subcategories.length} subcategories • Order: {category.display_order}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); openAddSubcategoryModal(category.id) }}
                                        className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                        title="Add Subcategory"
                                    >
                                        <Plus size={18} />
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); openEditCategoryModal(category) }}
                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                        title="Edit Category"
                                    >
                                        <Edit size={18} />
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleDeleteCategory(category.id) }}
                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        title="Delete Category"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                    {expandedCategories.has(category.id) ? (
                                        <ChevronUp size={20} className="text-gray-400" />
                                    ) : (
                                        <ChevronDown size={20} className="text-gray-400" />
                                    )}
                                </div>
                            </div>

                            {/* Subcategories */}
                            {expandedCategories.has(category.id) && (
                                <div className="border-t bg-gray-50">
                                    {category.subcategories.length === 0 ? (
                                        <div className="p-4 text-center text-gray-500 text-sm">
                                            No subcategories yet. Click + to add one.
                                        </div>
                                    ) : (
                                        <div className="divide-y divide-gray-200">
                                            {category.subcategories.map(sub => (
                                                <div key={sub.id} className="flex items-center justify-between p-3 pl-16 hover:bg-gray-100">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 bg-gray-200 rounded flex items-center justify-center text-sm">
                                                            {sub.icon || '📋'}
                                                        </div>
                                                        <div>
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-medium text-gray-800">{sub.name}</span>
                                                                {sub.name_am && (
                                                                    <span className="text-sm text-gray-500">({sub.name_am})</span>
                                                                )}
                                                                {!sub.is_active && (
                                                                    <span className="px-2 py-0.5 text-xs bg-red-100 text-red-700 rounded-full">Inactive</span>
                                                                )}
                                                            </div>
                                                            {sub.description && (
                                                                <p className="text-xs text-gray-500">{sub.description}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <button
                                                            onClick={() => openEditSubcategoryModal(sub, category.id)}
                                                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                                        >
                                                            <Edit size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteSubcategory(sub.id)}
                                                            className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>

            {/* Category Modal */}
            {showCategoryModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
                        <h2 className="text-xl font-bold mb-4">
                            {editingCategory ? 'Edit Category' : 'Add Category'}
                        </h2>
                        <form onSubmit={handleCategorySubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Name (English)</label>
                                    <input
                                        type="text"
                                        value={categoryForm.name}
                                        onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Name (Amharic)</label>
                                    <input
                                        type="text"
                                        value={categoryForm.name_am}
                                        onChange={(e) => setCategoryForm({ ...categoryForm, name_am: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Description (English)</label>
                                    <textarea
                                        value={categoryForm.description}
                                        onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500"
                                        rows={2}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Description (Amharic)</label>
                                    <textarea
                                        value={categoryForm.description_am}
                                        onChange={(e) => setCategoryForm({ ...categoryForm, description_am: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500"
                                        rows={2}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Icon</label>
                                    <select
                                        value={categoryForm.icon}
                                        onChange={(e) => setCategoryForm({ ...categoryForm, icon: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500"
                                    >
                                        {ICONS.map(icon => (
                                            <option key={icon} value={icon}>{icon}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
                                    <div className="flex gap-2 flex-wrap">
                                        {COLORS.map(color => (
                                            <button
                                                key={color}
                                                type="button"
                                                onClick={() => setCategoryForm({ ...categoryForm, color })}
                                                className={`w-8 h-8 rounded-full border-2 ${categoryForm.color === color ? 'border-gray-800' : 'border-transparent'}`}
                                                style={{ backgroundColor: color }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Display Order</label>
                                    <input
                                        type="number"
                                        value={categoryForm.display_order}
                                        onChange={(e) => setCategoryForm({ ...categoryForm, display_order: parseInt(e.target.value) || 0 })}
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500"
                                    />
                                </div>
                                <div className="flex items-center pt-6">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={categoryForm.is_active}
                                            onChange={(e) => setCategoryForm({ ...categoryForm, is_active: e.target.checked })}
                                            className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                                        />
                                        <span className="text-sm font-medium text-gray-700">Active</span>
                                    </label>
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowCategoryModal(false)}
                                    className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                                >
                                    {editingCategory ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Subcategory Modal */}
            {showSubcategoryModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
                        <h2 className="text-xl font-bold mb-4">
                            {editingSubcategory ? 'Edit Subcategory' : 'Add Subcategory'}
                        </h2>
                        <form onSubmit={handleSubcategorySubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Name (English)</label>
                                    <input
                                        type="text"
                                        value={subcategoryForm.name}
                                        onChange={(e) => setSubcategoryForm({ ...subcategoryForm, name: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Name (Amharic)</label>
                                    <input
                                        type="text"
                                        value={subcategoryForm.name_am}
                                        onChange={(e) => setSubcategoryForm({ ...subcategoryForm, name_am: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Description (English)</label>
                                    <textarea
                                        value={subcategoryForm.description}
                                        onChange={(e) => setSubcategoryForm({ ...subcategoryForm, description: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500"
                                        rows={2}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Description (Amharic)</label>
                                    <textarea
                                        value={subcategoryForm.description_am}
                                        onChange={(e) => setSubcategoryForm({ ...subcategoryForm, description_am: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500"
                                        rows={2}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Icon</label>
                                    <select
                                        value={subcategoryForm.icon}
                                        onChange={(e) => setSubcategoryForm({ ...subcategoryForm, icon: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500"
                                    >
                                        <option value="">No Icon</option>
                                        {ICONS.map(icon => (
                                            <option key={icon} value={icon}>{icon}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Display Order</label>
                                    <input
                                        type="number"
                                        value={subcategoryForm.display_order}
                                        onChange={(e) => setSubcategoryForm({ ...subcategoryForm, display_order: parseInt(e.target.value) || 0 })}
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500"
                                    />
                                </div>
                            </div>
                            <div className="flex items-center">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={subcategoryForm.is_active}
                                        onChange={(e) => setSubcategoryForm({ ...subcategoryForm, is_active: e.target.checked })}
                                        className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                                    />
                                    <span className="text-sm font-medium text-gray-700">Active</span>
                                </label>
                            </div>
                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowSubcategoryModal(false)}
                                    className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                                >
                                    {editingSubcategory ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default ServiceCategories
